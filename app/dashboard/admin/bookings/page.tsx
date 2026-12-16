

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import {
  FiCalendar,
  FiUser,
  FiTool,
  FiShield,
  FiRefreshCw,
} from "react-icons/fi";

type BookingStatus =
  | "requested"
  | "accepted"
  | "rejected"
  | "in-progress"
  | "completed"
  | "cancelled";

type PaymentStatus = "paid" | "unpaid";

type Booking = {
  id: string;
  service: string;
  customer: string;
  technician: string;
  date: string;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  amount: number;
};

type StatusFilter = BookingStatus | "all";

const bookingStatusLabels: Record<BookingStatus, string> = {
  requested: "Requested",
  accepted: "Accepted",
  rejected: "Rejected",
  "in-progress": "In Progress",
  completed: "Completed",
  cancelled: "Cancelled",
};

const bookingStatusStyles: Record<BookingStatus, string> = {
  requested: "bg-amber-100 text-amber-700",
  accepted: "bg-blue-100 text-blue-700",
  rejected: "bg-red-100 text-red-700",
  "in-progress": "bg-indigo-100 text-indigo-700",
  completed: "bg-green-100 text-green-700",
  cancelled: "bg-gray-100 text-gray-600",
};

const paymentStatusStyles: Record<PaymentStatus, string> = {
  paid: "bg-green-100 text-green-700",
  unpaid: "bg-gray-100 text-gray-600",
};

function formatDate(date: string) {
  if (!date) return "N/A";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "N/A";
  }

  return parsedDate.toLocaleDateString("en-BD", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatAmount(amount: number) {
  return `৳${Number(amount || 0).toLocaleString("en-BD")}`;
}

export default function AllBookingsPage() {
  const { data: session, isPending } = authClient.useSession();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("all");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const isAdmin = session?.user?.role === "admin";

  // Fetch all bookings from MongoDB.
  useEffect(() => {
    if (isPending || !isAdmin) return;

    let cancelled = false;

    const fetchBookings = async () => {
      try {
        const response = await fetch("/api/admin/bookings", {
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to fetch bookings."
          );
        }

        if (!cancelled) {
          setBookings(data.bookings || []);
          setError("");
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchBookings();

    return () => {
      cancelled = true;
    };
  }, [isPending, isAdmin]);

  // Filter bookings by status.
  const filteredBookings = bookings.filter(
    (booking) =>
      statusFilter === "all" ||
      booking.status === statusFilter
  );

  // Summary counts use all bookings, not only filtered results.
  const pendingCount = bookings.filter(
    (booking) => booking.status === "requested"
  ).length;

  const acceptedCount = bookings.filter(
    (booking) => booking.status === "accepted"
  ).length;

  const completedCount = bookings.filter(
    (booking) => booking.status === "completed"
  ).length;

  // Authentication loading.
  if (isPending) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <span className="loading loading-spinner loading-lg text-[#98745B]" />
      </div>
    );
  }

  // Guest access.
  if (!session?.user) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center text-center">
        <FiShield className="mb-4 text-5xl text-[#98745B]" />

        <h2 className="text-xl font-bold text-[#302820]">
          Please Sign In
        </h2>

        <Link
          href="/sign-in"
          className="btn mt-5 border-none bg-[#FFC928] text-[#302820]"
        >
          Sign In
        </Link>
      </div>
    );
  }

  // Admin-only page.
  if (!isAdmin) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center text-center">
        <FiShield className="mb-4 text-5xl text-red-500" />

        <h2 className="text-xl font-bold text-[#302820]">
          Access Denied
        </h2>

        <p className="mt-2 text-sm text-[#77716B]">
          Only administrators can view all platform bookings.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      {/* Page Heading */}
      <div>
        <p className="text-sm font-medium text-[#98745B]">
          Admin Dashboard / Bookings
        </p>

        <h1 className="mt-2 text-2xl font-bold text-[#302820] sm:text-3xl">
          All Bookings
        </h1>

        <p className="mt-2 text-sm text-[#77716B]">
          View and monitor all service bookings across FixMate.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-[#EAE4DC] bg-white p-5">
          <p className="text-sm text-[#77716B]">
            Total Bookings
          </p>

          <h2 className="mt-2 text-3xl font-bold text-[#302820]">
            {loading ? "..." : bookings.length}
          </h2>
        </div>

        <div className="rounded-xl border border-[#EAE4DC] bg-white p-5">
          <p className="text-sm text-[#77716B]">
            Requested
          </p>

          <h2 className="mt-2 text-3xl font-bold text-amber-600">
            {loading ? "..." : pendingCount}
          </h2>
        </div>

        <div className="rounded-xl border border-[#EAE4DC] bg-white p-5">
          <p className="text-sm text-[#77716B]">
            Accepted
          </p>

          <h2 className="mt-2 text-3xl font-bold text-blue-600">
            {loading ? "..." : acceptedCount}
          </h2>
        </div>

        <div className="rounded-xl border border-[#EAE4DC] bg-white p-5">
          <p className="text-sm text-[#77716B]">
            Completed
          </p>

          <h2 className="mt-2 text-3xl font-bold text-green-600">
            {loading ? "..." : completedCount}
          </h2>
        </div>
      </div>

      {/* Bookings Table */}
      <div className="overflow-hidden rounded-xl border border-[#EAE4DC] bg-white">
        <div className="flex flex-col gap-4 border-b border-[#EAE4DC] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[#302820]">
              Booking Records
            </h2>

            <p className="mt-1 text-sm text-[#77716B]">
              All customer service bookings.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
            <label
              htmlFor="booking-status"
              className="whitespace-nowrap text-sm text-[#77716B]"
            >
              Filter status:
            </label>

            <select
              id="booking-status"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value as StatusFilter)
              }
              className="rounded-lg border border-[#EAE4DC] bg-[#FFFCF7] px-3 py-2.5 text-sm text-[#302820] outline-none focus:border-[#98745B]"
            >
              <option value="all">All Bookings</option>
              <option value="requested">Requested</option>
              <option value="accepted">Accepted</option>
              <option value="rejected">Rejected</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex min-h-64 items-center justify-center">
            <span className="loading loading-spinner loading-lg text-[#98745B]" />
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-red-600">
              {error}
            </p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn mt-4 gap-2 border-none bg-[#FFC928] text-[#302820]"
            >
              <FiRefreshCw />
              Try Again
            </button>
          </div>
        )}

        {/* Table */}
        {!loading && !error && (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-250 text-left">
                <thead className="bg-[#FFF8EC] text-xs uppercase tracking-wide text-[#77716B]">
                  <tr>
                    <th className="px-5 py-4 font-semibold">
                      Booking / Service
                    </th>

                    <th className="px-5 py-4 font-semibold">
                      Customer
                    </th>

                    <th className="px-5 py-4 font-semibold">
                      Technician
                    </th>

                    <th className="px-5 py-4 font-semibold">
                      Date
                    </th>

                    <th className="px-5 py-4 font-semibold">
                      Booking Status
                    </th>

                    <th className="px-5 py-4 font-semibold">
                      Payment
                    </th>

                    <th className="px-5 py-4 font-semibold">
                      Amount
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#F0EBE4]">
                  {filteredBookings.map((booking) => (
                    <tr
                      key={booking.id}
                      className="hover:bg-[#FFFCF7]"
                    >
                      {/* Service */}
                      <td className="px-5 py-4">
                        <p className="text-sm font-semibold text-[#302820]">
                          {booking.service}
                        </p>

                        <p className="mt-1 text-xs text-[#99918A]">
                          {booking.id.slice(-8)}
                        </p>
                      </td>

                      {/* Customer */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2 text-sm text-[#302820]">
                          <FiUser className="shrink-0 text-[#98745B]" />
                          {booking.customer}
                        </div>
                      </td>

                      {/* Technician */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2 text-sm text-[#302820]">
                          <FiTool className="shrink-0 text-[#98745B]" />
                          {booking.technician}
                        </div>
                      </td>

                      {/* Date */}
                      <td className="whitespace-nowrap px-5 py-4">
                        <div className="flex items-center gap-2 text-sm text-[#77716B]">
                          <FiCalendar className="text-[#98745B]" />
                          {formatDate(booking.date)}
                        </div>
                      </td>

                      {/* Booking Status */}
                      <td className="px-5 py-4">
                        <span
                          className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${
                            bookingStatusStyles[booking.status] ||
                            "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {bookingStatusLabels[booking.status] ||
                            booking.status}
                        </span>
                      </td>

                      {/* Payment Status */}
                      <td className="px-5 py-4">
                        <span
                          className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${
                            paymentStatusStyles[booking.paymentStatus] ||
                            "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {booking.paymentStatus === "paid"
                            ? "Paid"
                            : "Unpaid"}
                        </span>
                      </td>

                      {/* Amount */}
                      <td className="whitespace-nowrap px-5 py-4 text-sm font-semibold text-[#302820]">
                        {formatAmount(booking.amount)}
                      </td>
                    </tr>
                  ))}

                  {filteredBookings.length === 0 && (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-5 py-12 text-center text-sm text-[#77716B]"
                      >
                        No bookings found for this status.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="border-t border-[#EAE4DC] px-5 py-4 text-sm text-[#77716B]">
              Showing {filteredBookings.length} of {bookings.length} bookings
            </div>
          </>
        )}
      </div>
    </div>
  );
}
