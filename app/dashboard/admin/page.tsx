


"use client";

import { useEffect, useState } from "react";

type DashboardStats = {
  totalUsers: number;
  totalTechnicians: number;
  pendingServices: number;
};

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    totalTechnicians: 0,
    pendingServices: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/admin/dashboard-stats`
        );

        if (!response.ok) {
          throw new Error("Failed to fetch dashboard statistics");
        }

        const data: DashboardStats = await response.json();

        setStats(data);
      } catch (err) {
        console.error("Dashboard stats error:", err);
        setError("Could not load dashboard statistics.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardStats();
  }, []);

  return (
    <div className="space-y-6">

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">

        <div className="bg-white border border-[#E9DDCC] rounded-xl p-6">
          <p className="text-sm text-[#8B7968]">
            Total Users
          </p>
          <h2 className="text-3xl font-bold mt-2 text-[#302820]">
            {loading ? "..." : stats.totalUsers}
          </h2>
        </div>

        <div className="bg-white border border-[#E9DDCC] rounded-xl p-6">
          <p className="text-sm text-[#8B7968]">
            Total Technicians
          </p>
          <h2 className="text-3xl font-bold mt-2 text-[#302820]">
            {loading ? "..." : stats.totalTechnicians}
          </h2>
        </div>

        <div className="bg-white border border-[#E9DDCC] rounded-xl p-6">
          <p className="text-sm text-[#8B7968]">
            Pending Services
          </p>
          <h2 className="text-3xl font-bold mt-2 text-[#302820]">
            {loading ? "..." : stats.pendingServices}
          </h2>
        </div>

      </div>

      {error && (
        <p className="text-sm text-red-600">{error}</p>
      )}

    </div>
  );
}
