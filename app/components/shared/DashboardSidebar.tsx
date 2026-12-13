
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { authClient } from "@/lib/auth-client";

type DashboardLink = {
  label: string;
  href: string;
};

export default function DashboardSidebar() {
  const pathname = usePathname();
  const { data: session } = authClient.useSession();

  const user = session?.user as
    | { role?: string }
    | undefined;

    //temp
    const role = pathname.startsWith("/dashboard/admin")
  ? "admin"
  : pathname.startsWith("/dashboard/technician")
  ? "technician"
  : "customer";
  //const role = user?.role || "customer";

  // Navigation links for each role
  const navigation: Record<string, DashboardLink[]> = {
    admin: [
      { label: "Overview", href: "/dashboard/admin" },
      { label: "Manage Users", href: "/dashboard/admin/users" },
      { label: "Manage Services", href: "/dashboard/admin/services" },
      { label: "All Bookings", href: "/dashboard/admin/bookings" },
      { label: "Transactions", href: "/dashboard/admin/transactions" },
      { label: "My Profile", href: "/dashboard/profile" },
    ],

    technician: [
      { label: "Overview", href: "/dashboard/technician" },
      { label: "My Services", href: "/dashboard/my-services" },
      { label: "Add Service", href: "/dashboard/technician/add-service" },
      { label: "Service Requests", href: "/dashboard/requests" },
      { label: "My Earnings", href: "/dashboard/earnings" },
      { label: "My Profile", href: "/dashboard/profile" },
    ],

    customer: [
      { label: "Overview", href: "/dashboard/user" },
      { label: " All Services", href: "/services" },
      { label: "My Bookings", href: "/dashboard/bookings" },
      { label: "Payment History", href: "/dashboard/payments" },
      { label: "My Profile", href: "/dashboard/profile" },
    ],
  };

  const links = navigation[role] || navigation.customer;

  const getLinkClass = (href: string) => {
    const isActive =
      pathname === href ||
      (href !== "/dashboard" && pathname.startsWith(href + "/"));

    return `block whitespace-nowrap rounded-lg px-4 py-3 text-sm font-medium transition ${
      isActive
        ? "bg-[#FFC928] text-[#302820]"
        : "hover:bg-[#EAD5BC] text-[#302820]"
    }`;
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 shrink-0 flex-col bg-[#F3E6D4] border-r border-[#E9DDCC] p-5">

        <div className="mb-6">
          <h2 className="text-lg font-bold">
            {role === "admin"
              ? "Admin Panel"
              : role === "technician"
              ? "Technician Panel"
              : "Customer Panel"}
          </h2>

          <p className="text-xs text-[#8B7968] mt-1">
            Manage your FixMate account
          </p>
        </div>

        <nav className="flex flex-col gap-2">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={getLinkClass(link.href)}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="mt-auto pt-6">
          <Link
            href="/sign-in"
            className="block rounded-lg px-4 py-3 text-sm font-medium hover:bg-[#EAD5BC] transition"
          >
            Logout
          </Link>
        </div>
      </aside>

      {/* Mobile Navigation */}
      <div className="md:hidden w-full bg-[#F3E6D4] border-b border-[#E9DDCC] px-3 py-3">
        <div className="flex gap-2 overflow-x-auto">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={getLinkClass(link.href)}
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
