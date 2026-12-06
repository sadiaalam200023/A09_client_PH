
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function DashboardNavbar() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user as
    | {
        name?: string;
        email?: string;
        image?: string | null;
      }
    | undefined;

  const handleLogout = async () => {
    try {
      await authClient.signOut();
      router.push("/sign-in");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const initials = user?.name
    ? user.name.charAt(0).toUpperCase()
    : "U";

  return (
    <header className="w-full bg-[#FFF8EC] border-b border-[#E9DDCC]">
      <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-16 flex items-center justify-between">

          {/* Logo */}
          <Link
            href="/"
            className="text-2xl font-extrabold text-[#302820]"
          >
            Fix<span className="text-[#F4AD18]">Mate</span>
          </Link>

          {/* User Information */}
          <div className="flex items-center gap-3">

            {isPending ? (
              <span className="text-sm text-[#8B7968]">
                Loading...
              </span>
            ) : user ? (
              <>
                {/* Profile Photo */}
                <Link
                  href="/dashboard/profile"
                  className="flex items-center gap-2"
                >
                  {user.image ? (
                    <img
                      src={user.image}
                      alt="Profile"
                      className="w-10 h-10 rounded-full object-cover border border-[#E9DDCC]"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-[#FFC928] flex items-center justify-center font-bold">
                      {initials}
                    </div>
                  )}

                  <div className="hidden sm:block">
                    <p className="text-sm font-semibold">
                      {user.name || "User"}
                    </p>
                    <p className="text-xs text-[#8B7968]">
                      {user.email}
                    </p>
                  </div>
                </Link>

                {/* Logout */}
                <button
                  onClick={handleLogout}
                  className="px-3 py-2 text-sm font-semibold border border-[#E9DDCC] rounded-lg hover:bg-[#F3E6D4] transition"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link
                href="/sign-in"
                className="px-4 py-2 bg-[#FFC928] rounded-lg font-semibold hover:bg-[#F4AD18] transition"
              >
                Sign In
              </Link>
            )}

          </div>
        </div>
      </div>
    </header>
  );
}
