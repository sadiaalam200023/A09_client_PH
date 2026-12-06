
import Link from "next/link";

export default function DashboardFooter() {
  return (
    <footer className="bg-[#FFF8EC] border-t border-[#E9DDCC] px-4 sm:px-6 py-5">
      <div className="max-w-full mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">

        {/* Copyright */}
        <p className="text-sm text-[#8B7968] text-center">
          2026 FixMate. All rights reserved.
        </p>

        {/* Footer Links */}
        <div className="flex items-center gap-5 text-sm">
          <Link
            href="/"
            className="text-[#8B7968] hover:text-[#302820] transition"
          >
            Home
          </Link>

          <Link
            href="/services"
            className="text-[#8B7968] hover:text-[#302820] transition"
          >
            Services
          </Link>

          <Link
            href="/about"
            className="text-[#8B7968] hover:text-[#302820] transition"
          >
            About
          </Link>
        </div>

      </div>
    </footer>
  );
}
