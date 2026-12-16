// import { NextResponse } from "next/server";
// import { headers } from "next/headers";
// import { ObjectId } from "mongodb";
// import { auth, db } from "@/lib/auth";

// type Role = "customer" | "technician" | "admin";

// export async function PATCH(
//   request: Request,
//   { params }: { params: Promise<{ id: string }> }
// ) {
//   try {
//     const requestHeaders = await headers();

//     // Verify the logged-in admin.
//     const session = await auth.api.getSession({
//       headers: requestHeaders,
//     });

//     if (!session || session.user.role !== "admin") {
//       return NextResponse.json(
//         { message: "Admin access required." },
//         { status: 403 }
//       );
//     }

//     const adminEmail = session.user.email.toLowerCase();

//     const adminRecord = await db.collection("users").findOne({
//       email: adminEmail,
//       role: "admin",
//     });

//     if (!adminRecord) {
//       return NextResponse.json(
//         { message: "Admin account not found." },
//         { status: 403 }
//       );
//     }

//     const { id } = await params;
//     const { role } = await request.json();

//     if (!ObjectId.isValid(id)) {
//       return NextResponse.json(
//         { message: "Invalid user ID." },
//         { status: 400 }
//       );
//     }

//     const allowedRoles: Role[] = [
//       "customer",
//       "technician",
//       "admin",
//     ];

//     if (!allowedRoles.includes(role)) {
//       return NextResponse.json(
//         { message: "Invalid role." },
//         { status: 400 }
//       );
//     }

//     // Find the selected FixMate user.
//     const targetUser = await db.collection("users").findOne({
//       _id: new ObjectId(id),
//     });

//     if (!targetUser) {
//       return NextResponse.json(
//         { message: "User not found." },
//         { status: 404 }
//       );
//     }

//     const targetEmail = targetUser.email.toLowerCase();

//     // Prevent changing the current admin's own role.
//     if (targetEmail === adminEmail) {
//       return NextResponse.json(
//         { message: "You cannot change your own role." },
//         { status: 403 }
//       );
//     }

//     // Find the corresponding Better Auth user.
//     const authUser = await db.collection("user").findOne({
//       email: targetEmail,
//     });

//     const authUserId = authUser?.id ||
//       (authUser?._id ? authUser._id.toString() : null);

//     if (!authUserId) {
//       return NextResponse.json(
//         { message: "Better Auth user record not found." },
//         { status: 404 }
//       );
//     }

//     // Map FixMate role to Better Auth's built-in role.
//     const betterAuthRole = role === "admin" ? "admin" : "user";

//     // Map FixMate role to the additional accountType field.
//     const accountType =
//       role === "technician" ? "technician" : "customer";

//     // Update Better Auth's built-in admin role.
//     await auth.api.setRole({
//       body: {
//         userId: authUserId,
//         role: betterAuthRole,
//       },
//       headers: requestHeaders,
//     });

//     // Update Better Auth's additional accountType field.
//     await auth.api.adminUpdateUser({
//       body: {
//         userId: authUserId,
//         data: {
//           accountType,
//         },
//       },
//       headers: requestHeaders,
//     });

//     // Update the FixMate users collection.
//     await db.collection("users").updateOne(
//       { _id: new ObjectId(id) },
//       {
//         $set: {
//           role,
//           updatedAt: new Date(),
//         },
//       }
//     );

//     return NextResponse.json({
//       message: `User role changed to ${role} successfully.`,
//       role,
//     });
//   } catch (error) {
//     console.error("Update user role error:", error);

//     return NextResponse.json(
//       { message: "Failed to update user role." },
//       { status: 500 }
//     );
//   }
// }


import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { ObjectId } from "mongodb";
import { auth, db } from "@/lib/auth";

type Role = "customer" | "technician" | "admin";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const requestHeaders = await headers();

    // 1. Verify the current session.
    const session = await auth.api.getSession({
      headers: requestHeaders,
    });

    if (!session || session.user.role !== "admin") {
      return NextResponse.json(
        { message: "Admin access required." },
        { status: 403 }
      );
    }

    const adminEmail = session.user.email.toLowerCase();

    // 2. Verify the admin in FixMate users collection.
    const adminUser = await db.collection("users").findOne({
      email: adminEmail,
      role: "admin",
    });

    if (!adminUser) {
      return NextResponse.json(
        { message: "Admin account not found." },
        { status: 403 }
      );
    }

    // 3. Read target user and requested role.
    const { id } = await params;
    const body = await request.json();
    const role = body.role as Role;

    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Invalid user ID." },
        { status: 400 }
      );
    }

    const allowedRoles: Role[] = [
      "customer",
      "technician",
      "admin",
    ];

    if (!allowedRoles.includes(role)) {
      return NextResponse.json(
        { message: "Invalid role." },
        { status: 400 }
      );
    }

    const targetUser = await db.collection("users").findOne({
      _id: new ObjectId(id),
    });

    if (!targetUser || !targetUser.email) {
      return NextResponse.json(
        { message: "FixMate user not found." },
        { status: 404 }
      );
    }

    const targetEmail = targetUser.email.toLowerCase();

    // 4. Prevent changing your own role.
    if (targetEmail === adminEmail) {
      return NextResponse.json(
        { message: "You cannot change your own role." },
        { status: 403 }
      );
    }

    // 5. Find the corresponding Better Auth account.
    // Do not assume the MongoDB collection name.
    const authUsers = await auth.api.listUsers({
      query: {
        filterField: "email",
        filterValue: targetEmail,
        filterOperator: "eq",
        limit: 10,
      },
      headers: requestHeaders,
    });

    const authUser = authUsers.users.find(
      (user) => user.email.toLowerCase() === targetEmail
    );

    if (!authUser) {
      return NextResponse.json(
        {
          message:
            "No matching Better Auth account was found for this email. Check whether this user registered through Better Auth.",
        },
        { status: 404 }
      );
    }

    // 6. Map FixMate roles to Better Auth roles.
    const betterAuthRole =
      role === "admin" ? "admin" : "user";

    const accountType =
      role === "technician" ? "technician" : "customer";

    // 7. Update Better Auth additional accountType field.
    await auth.api.adminUpdateUser({
      body: {
        userId: authUser.id,
        data: {
          accountType,
        },
      },
      headers: requestHeaders,
    });

    // 8. Update Better Auth Admin plugin role.
    await auth.api.setRole({
      body: {
        userId: authUser.id,
        role: betterAuthRole,
      },
      headers: requestHeaders,
    });

    // 9. Update the FixMate users collection.
    const result = await db.collection("users").updateOne(
      {
        _id: new ObjectId(id),
      },
      {
        $set: {
          role,
          updatedAt: new Date(),
        },
      }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { message: "Failed to update FixMate user." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: `User role updated to ${role} successfully.`,
      role,
    });
  } catch (error) {
    console.error("Role update error:", error);

    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : "Failed to update user role.",
      },
      { status: 500 }
    );
  }
}