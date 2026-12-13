

"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { FaWrench, FaBars, FaTimes, FaSignOutAlt } from "react-icons/fa";
import { authClient } from "@/lib/auth-client";
import { toast } from "react-toastify";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Services", href: "/services" },
  { name: "About", href: "/about" },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  const closeMenu = () => setMenuOpen(false);

  const dashboardLink =
    user?.role === "admin"
      ? "/dashboard/admin"
      : user?.accountType === "technician"
        ? "/dashboard/technician"
        : "/dashboard/user";

  const handleSignOut = async () => {
    try {
      await authClient.signOut();
      toast.success("Signed out successfully!");
      closeMenu();
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Could not sign out. Please try again.");
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-[#FFF8EC] border-b border-[#E9DDCC]">
      <div className="navbar max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-20">

        {/* Logo */}
        <div className="navbar-start">
          <Link
            href="/"
            onClick={closeMenu}
            className="flex items-center gap-2 text-xl sm:text-2xl font-bold text-[#302820]"
          >
            <span className="flex items-center justify-center w-10 h-10 rounded-lg bg-[#FFC928] text-[#302820]">
              <FaWrench />
            </span>
            FixMate
          </Link>
        </div>

        {/* Desktop Navigation */}
        <div className="navbar-center hidden lg:flex">
          <ul className="menu menu-horizontal gap-2 px-1">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={`rounded-lg px-4 py-2 font-medium transition-colors ${
                    isActive(link.href)
                      ? "bg-[#F3E6D4] text-[#302820]"
                      : "text-[#77716B] hover:bg-[#F3E6D4] hover:text-[#302820]"
                  }`}
                >
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Desktop Auth Links */}
        <div className="navbar-end hidden lg:flex gap-3">
          {isPending ? (
            <span className="text-sm text-[#77716B]">Loading...</span>
          ) : user ? (
            <>
              <span className="font-medium text-[#302820]">
                Hi, {user.name}
              </span>

              <Link
                href={dashboardLink}
                className="btn btn-ghost bg-transparent border-none shadow-none text-[#302820] hover:bg-[#F3E6D4]"
              >
                Dashboard
              </Link>

              <button
                onClick={handleSignOut}
                className="btn bg-[#FFC928] text-[#302820] border-none shadow-none hover:bg-[#F4AD18]"
              >
                <FaSignOutAlt />
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link
                href="/sign-in"
                className="btn btn-ghost bg-transparent border-none shadow-none text-[#302820] hover:bg-[#F3E6D4] hover:shadow-none"
              >
                Sign In
              </Link>

              <Link
                href="/sign-up"
                className="btn bg-[#FFC928] text-[#302820] border-none shadow-none hover:bg-[#F4AD18] hover:shadow-none active:translate-y-0"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>

        {/* Mobile / Tablet Menu Button */}
        <div className="navbar-end lg:hidden">
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            className="btn btn-square btn-ghost bg-transparent border-none shadow-none hover:bg-[#F3E6D4]"
          >
            {menuOpen ? (
              <FaTimes className="text-xl text-[#302820]" />
            ) : (
              <FaBars className="text-xl text-[#302820]" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Dropdown */}
      {menuOpen && (
        <div className="lg:hidden border-t border-[#E9DDCC] bg-[#FFF8EC]">
          <div className="max-w-7xl mx-auto px-5 py-5 flex flex-col gap-3">

            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={closeMenu}
                className={`rounded-lg px-4 py-3 font-medium transition-colors ${
                  isActive(link.href)
                    ? "bg-[#F3E6D4] text-[#302820]"
                    : "text-[#77716B] hover:bg-[#F3E6D4] hover:text-[#302820]"
                }`}
              >
                {link.name}
              </Link>
            ))}

            <div className="divider my-1 border-[#E9DDCC]"></div>

            {isPending ? (
              <p className="text-center text-sm text-[#77716B]">
                Loading...
              </p>
            ) : user ? (
              <>
                <p className="px-4 font-medium text-[#302820]">
                  Signed in as {user.name}
                </p>

                <Link
                  href={dashboardLink}
                  onClick={closeMenu}
                  className="btn btn-ghost text-[#302820] hover:bg-[#F3E6D4]"
                >
                  Dashboard
                </Link>

                <button
                  onClick={handleSignOut}
                  className="btn bg-[#FFC928] text-[#302820] border-none hover:bg-[#F4AD18]"
                >
                  <FaSignOutAlt />
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/sign-in"
                  onClick={closeMenu}
                  className="btn btn-ghost text-[#302820] hover:bg-[#F3E6D4]"
                >
                  Sign In
                </Link>

                <Link
                  href="/sign-up"
                  onClick={closeMenu}
                  className="btn bg-[#FFC928] text-[#302820] border-none hover:bg-[#F4AD18]"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
