


import DashboardNavbar from "@/app/components/shared/DashboardNavbar";
import DashboardSidebar from "@/app/components/shared/DashboardSidebar";
import DashboardFooter from "@/app/components/shared/DashboardFooter";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-[#FFF8EC] text-[#302820]">
      {/* Dashboard Navbar */}
      <div className="sticky top-0 z-50 shrink-0">
        <DashboardNavbar />
      </div>

      {/* Dashboard Body */}
      <div className="flex flex-1 flex-col lg:flex-row">
        {/* Shared Sidebar / Mobile Navigation */}
        <DashboardSidebar />

        {/* Main Content */}
        <main className="min-w-0 w-full flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>

      {/* Dashboard Footer */}
      <DashboardFooter />
    </div>
  );
}
