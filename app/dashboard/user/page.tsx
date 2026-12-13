
"use client";

import { useEffect, useState } from "react";
import {
  FaClipboardList,
  FaTools,
  FaCheckCircle,
} from "react-icons/fa";
import { authClient } from "@/lib/auth-client";

type DashboardStats = {
  totalRequests: number;
  activeJobs: number;
  completedJobs: number;
};

export default function CustomerDashboard() {
  const { data: session, isPending } = authClient.useSession();

  const [stats, setStats] = useState<DashboardStats>({
    totalRequests: 0,
    activeJobs: 0,
    completedJobs: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const customerEmail = session?.user?.email;

  useEffect(() => {
  if (isPending || !customerEmail) return;

  const fetchDashboardStats = async () => {
    try {
      setError("");

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/customer/dashboard-stats?email=${encodeURIComponent(customerEmail)}`,
        {
          cache: "no-store",
        }
      );

      if (!response.ok) {
        throw new Error("Failed to load dashboard statistics.");
      }

      const result: DashboardStats = await response.json();

      setStats(result);
    } catch (err) {
      console.error("Dashboard stats error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  fetchDashboardStats();
}, [customerEmail, isPending]);

  const statCards = [
    {
      title: "Total Requests",
      value: stats.totalRequests,
      description: "All your service requests",
      icon: FaClipboardList,
    },
    {
      title: "Active Jobs",
      value: stats.activeJobs,
      description: "Accepted and ongoing jobs",
      icon: FaTools,
    },
    {
      title: "Completed Jobs",
      value: stats.completedJobs,
      description: "Successfully completed jobs",
      icon: FaCheckCircle,
    },
  ];

  return (
    <main className="min-h-screen bg-[#FFF8EC] p-5 md:p-8">
      <div className="mx-auto max-w-7xl">

        {/* Page heading */}
        <div className="mb-8">
          <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-[#98745B]">
            Customer Dashboard
          </p>

          <h1 className="text-2xl font-bold text-[#302820] md:text-3xl">
            Dashboard Overview
          </h1>

          <p className="mt-2 text-sm text-[#77716B]">
            Keep track of your service requests and repair jobs.
          </p>
        </div>

        {/* Error message */}
        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Statistics cards */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {statCards.map((card) => {
            const Icon = card.icon;

            return (
              <div
                key={card.title}
                className="rounded-2xl border border-[#E9DDCC] bg-white p-6"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-[#77716B]">
                      {card.title}
                    </p>

                    <h2 className="mt-3 text-3xl font-bold text-[#302820]">
                      {loading ? (
                        <span className="inline-block h-9 w-12 animate-pulse rounded bg-[#F3EDE5]" />
                      ) : (
                        card.value
                      )}
                    </h2>
                  </div>

                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FFF1C2] text-[#806047]">
                    <Icon size={21} />
                  </div>
                </div>

                <p className="mt-5 border-t border-[#F0E9E0] pt-4 text-sm text-[#77716B]">
                  {card.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}
