import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth, db } from "@/lib/auth";

export async function GET() {
  try {
    // Verify logged-in admin.
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session || session.user.role !== "admin") {
      return NextResponse.json(
        { message: "Admin access required." },
        { status: 403 }
      );
    }

    // Also verify the application role in FixMate users collection.
    const adminUser = await db.collection("users").findOne({
      email: session.user.email.toLowerCase(),
      role: "admin",
    });

    if (!adminUser) {
      return NextResponse.json(
        { message: "Admin account not found." },
        { status: 403 }
      );
    }

    // Fetch every booking.
    const bookings = await db
      .collection("bookings")
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    const formattedBookings = bookings.map((booking) => {
      const bookingDate = booking.preferredDate
        ? new Date(booking.preferredDate)
        : null;

      return {
        id: booking._id.toString(),
        service: booking.serviceTitle || "Unknown Service",
        customer: booking.customerName || "Unknown Customer",
        technician: booking.technicianName || "Not Assigned",
        date:
          bookingDate &&
          !Number.isNaN(bookingDate.getTime())
            ? bookingDate.toISOString()
            : "",
        status: booking.status || "requested",
        paymentStatus: booking.paymentStatus || "unpaid",
        amount: Number(
          booking.finalAmount ?? booking.basePrice ?? 0
        ),
      };
    });

    return NextResponse.json({
      bookings: formattedBookings,
    });
  } catch (error) {
    console.error("Admin bookings error:", error);

    return NextResponse.json(
      { message: "Failed to fetch bookings." },
      { status: 500 }
    );
  }
}