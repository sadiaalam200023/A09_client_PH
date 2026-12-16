import { NextResponse } from "next/server";
import { connection } from "next/server";
import { auth, db } from "@/lib/auth";

export async function GET(request: Request) {
  // Prevent build-time prerendering of this request-specific API.
  await connection();

  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session || session.user.role !== "admin") {
      return NextResponse.json(
        { message: "Admin access required." },
        { status: 403 }
      );
    }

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

    const users = await db
      .collection("users")
      .find({})
      .sort({ _id: -1 })
      .toArray();

    const formattedUsers = users.map((user) => {
      const joinedDate = user.createdAt
        ? new Date(user.createdAt)
        : user._id.getTimestamp();

      return {
        id: user._id.toString(),
        name: user.name || "Unnamed User",
        email: user.email || "",
        image: user.image || "",
        role: user.role || "customer",
        joinedDate: joinedDate.toISOString(),
        isCurrentAdmin:
          user.email?.toLowerCase() ===
          session.user.email.toLowerCase(),
      };
    });

    return NextResponse.json({
      users: formattedUsers,
    });
  } catch (error) {
    console.error("Fetch users error:", error);

    return NextResponse.json(
      { message: "Failed to fetch users." },
      { status: 500 }
    );
  }
}