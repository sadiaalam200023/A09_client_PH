import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { ObjectId } from "mongodb";
import { auth, db } from "@/lib/auth";

export async function GET() {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session || session.user.role !== "admin") {
      return NextResponse.json(
        { message: "Admin access required." },
        { status: 403 }
      );
    }

    const adminRecord = await db.collection("users").findOne({
      email: session.user.email.toLowerCase(),
      role: "admin",
    });

    if (!adminRecord) {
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
      const joinedDate =
        user.createdAt
          ? new Date(user.createdAt)
          : user._id instanceof ObjectId
            ? user._id.getTimestamp()
            : null;

      return {
        id: user._id.toString(),
        name: user.name || "Unnamed User",
        email: user.email || "",
        image: user.image || "",
        role: user.role || "customer",
        joinedDate: joinedDate?.toISOString() || "",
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