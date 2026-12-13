
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { toast } from "react-toastify";
import {
  FaTools,
  FaCheckCircle,
  FaClipboardList,
  FaPlus,
  FaArrowRight,
} from "react-icons/fa";

type DashboardStats = {
  totalServices: number;
  approvedServices: number;
  pendingRequests: number;
};

export default function TechnicianDashboard() {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  const [stats, setStats] = useState<DashboardStats>({
    totalServices: 0,
    approvedServices: 0,
    pendingRequests: 0,
  });

  const [loading, setLoading] = useState(true);

 
   useEffect(() => {
    if (isPending || !user?.email) return;
    const fetchStats = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/technician/dashboard-stats?email=${encodeURIComponent(
            user.email
          )}`,
          { cache: "no-store" }
        );

        if (!response.ok) {
          throw new Error("Failed to load dashboard statistics");
        }

        const data = await response.json();

        setStats({
          totalServices: data.totalServices ?? 0,
          approvedServices: data.approvedServices ?? 0,
          pendingRequests: data.pendingRequests ?? 0,
        });
      } catch (error) {
        console.error(error);
        toast.error("Could not load dashboard statistics.");
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [user?.email, isPending]);

  const statCards = [
    {
      title: "Total Services",
      value: stats.totalServices,
      icon: <FaTools />,
      description: "Services you have added",
    },
    {
      title: "Approved Services",
      value: stats.approvedServices,
      icon: <FaCheckCircle />,
      description: "Services visible to customers",
    },
    {
      title: "Pending Requests",
      value: stats.pendingRequests,
      icon: <FaClipboardList />,
      description: "New customer booking requests",
    },
  ];

  return (
    <main className="min-h-screen bg-[#FFF8EC] px-5 py-10 md:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-[#98745B]">
              TECHNICIAN PANEL
            </p>
            <h1 className="mt-2 text-3xl font-bold text-[#302820]">
              Welcome, {user?.name || "Technician"}!
            </h1>
            <p className="mt-2 text-[#77716B]">
              Manage your services and keep track of customer requests.
            </p>
          </div>

          <Link
            href="/dashboard/technician/add-service"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#FFC928] px-6 py-3 font-bold text-[#302820] transition hover:bg-[#f0b900]"
          >
            <FaPlus />
            Add New Service
          </Link>
        </div>

        <section className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {statCards.map((card) => (
            <div
              key={card.title}
              className="rounded-xl border border-[#E9DDCC] bg-white p-6"
            >
              <div className="flex items-center justify-between">
                <p className="font-semibold text-[#77716B]">
                  {card.title}
                </p>
                <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#FFF3CE] text-xl text-[#806047]">
                  {card.icon}
                </span>
              </div>

              <p className="mt-5 text-4xl font-bold text-[#302820]">
                {loading ? "..." : card.value}
              </p>

              <p className="mt-2 text-sm text-[#77716B]">
                {card.description}
              </p>
            </div>
          ))}
        </section>

        
      </div>
    </main>
  );
}
