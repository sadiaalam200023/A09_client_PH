

import DashboardNavbar from "@/app/components/shared/DashboardNavbar";
import DashboardSidebar from "@/app/components/shared/DashboardSidebar";
import DashboardFooter from "@/app/components/shared/DashboardFooter";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-[#FFF8EC] text-[#302820]">

      {/* Dashboard Navbar */}
      <div className="sticky top-0 z-50">
        <DashboardNavbar />
      </div>

      {/* Dashboard Body */}
      <div className="flex flex-1">

        {/* Shared Sidebar */}
        <DashboardSidebar />

        {/* Main Content */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
          {children}
        </main>

      </div>

      {/* Dashboard Footer */}
      <DashboardFooter />

    </div>
  );
}
