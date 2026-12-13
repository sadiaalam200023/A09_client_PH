

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { auth } from "@/lib/auth";

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // 1. Allow visitors to browse the services listing
  if (pathname === "/services") {
    return NextResponse.next();
  }

  // 2. Check whether the user is logged in
  const session = await auth.api.getSession({
    headers: request.headers,
  });

  const user = session?.user;

  if (!user) {
    return NextResponse.redirect(
      new URL("/sign-in", request.url)
    );
  }

  // 3. Only customers can access booking pages
  if (pathname.endsWith("/book")) {
    if (
      user.accountType !== "customer" ||
      user.role === "admin"
    ) {
      return NextResponse.redirect(
        new URL("/services", request.url)
      );
    }
  }

  // 4. Admin dashboard protection
  if (pathname.startsWith("/dashboard/admin")) {
    if (user.role !== "admin") {
      const destination =
        user.accountType === "technician"
          ? "/dashboard/technician"
          : "/dashboard/user";

      return NextResponse.redirect(
        new URL(destination, request.url)
      );
    }
  }

  // 5. Technician dashboard protection
  if (pathname.startsWith("/dashboard/technician")) {
    if (
      user.role !== "admin" &&
      user.accountType !== "technician"
    ) {
      return NextResponse.redirect(
        new URL("/dashboard/user", request.url)
      );
    }

    if (user.role === "admin") {
      return NextResponse.redirect(
        new URL("/dashboard/admin", request.url)
      );
    }
  }

  // 6. Customer dashboard protection
  if (pathname.startsWith("/dashboard/user")) {
    if (user.role === "admin") {
      return NextResponse.redirect(
        new URL("/dashboard/admin", request.url)
      );
    }

    if (user.accountType === "technician") {
      return NextResponse.redirect(
        new URL("/dashboard/technician", request.url)
      );
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/services/:path*",
  ],
};
