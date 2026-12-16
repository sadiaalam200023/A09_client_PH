import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth, db } from "@/lib/auth";

// GET PROFILE
export async function GET() {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json(
        { message: "Please sign in." },
        { status: 401 }
      );
    }

    const email = session.user.email.toLowerCase();

    const user = await db.collection("users").findOne(
      { email },
      {
        projection: {
          name: 1,
          email: 1,
          image: 1,
          role: 1,
          phone: 1,
          area: 1,
          bio: 1,
        },
      }
    );

    if (!user) {
      return NextResponse.json(
        { message: "User profile not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      name: user.name || "",
      email: user.email,
      image: user.image || "",
      role: user.role || "customer",
      phone: user.phone || "",
      area: user.area || "",
      bio: user.bio || "",
    });
  } catch (error) {
    console.error("Get profile error:", error);

    return NextResponse.json(
      { message: "Failed to load profile." },
      { status: 500 }
    );
  }
}

// UPDATE PROFILE
export async function POST(request: Request) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json(
        { message: "Please sign in." },
        { status: 401 }
      );
    }

    const email = session.user.email.toLowerCase();

    const body = await request.json();

    const name =
      typeof body.name === "string" ? body.name.trim() : "";

    const image =
      typeof body.image === "string" ? body.image.trim() : "";

    const phone =
      typeof body.phone === "string" ? body.phone.trim() : "";

    const area =
      typeof body.area === "string" ? body.area.trim() : "";

    const bio =
      typeof body.bio === "string" ? body.bio.trim() : "";

    if (!name || name.length > 80) {
      return NextResponse.json(
        { message: "Please enter a valid name." },
        { status: 400 }
      );
    }

    if (image) {
      try {
        const imageUrl = new URL(image);

        if (imageUrl.protocol !== "https:") {
          throw new Error("Invalid URL protocol.");
        }
      } catch {
        return NextResponse.json(
          { message: "Please provide a valid HTTPS image URL." },
          { status: 400 }
        );
      }
    }

    if (
      phone.length > 30 ||
      area.length > 100 ||
      bio.length > 500
    ) {
      return NextResponse.json(
        { message: "One or more profile fields are too long." },
        { status: 400 }
      );
    }

    const result = await db.collection("users").updateOne(
      { email },
      {
        $set: {
          name,
          image,
          phone,
          area,
          bio,
          updatedAt: new Date(),
        },
      }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { message: "User profile not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Profile updated successfully.",
    });
  } catch (error) {
    console.error("Update profile error:", error);

    return NextResponse.json(
      { message: "Failed to update profile." },
      { status: 500 }
    );
  }
}