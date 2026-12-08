
"use client";

import { useState } from "react";

type BookingStatus = "Pending" | "Confirmed" | "Completed" | "Cancelled";
type PaymentStatus = "Paid" | "Unpaid" | "Refunded" | "Processing";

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

const initialBookings: Booking[] = [
  {
    id: "BK-1001",
    service: "iPhone Screen Replacement",
    customer: "Nusrat Jahan",
    technician: "Rahim Ahmed",
    date: "Dec 05, 2026",
    status: "Completed",
    paymentStatus: "Paid",
    amount: 85,
  },
  {
    id: "BK-1002",
    service: "Laptop Keyboard Replacement",
    customer: "Tanvir Hasan",
    technician: "Sakib Ahmed",
    date: "Dec 06, 2026",
    status: "Confirmed",
    paymentStatus: "Unpaid",
    amount: 45,
  },
  {
    id: "BK-1003",
    service: "Air Conditioner Installation",
    customer: "Farhana Islam",
    technician: "Shahidul Islam",
    date: "Dec 06, 2026",
    status: "Pending",
    paymentStatus: "Processing",
    amount: 75,
  },
  {
    id: "BK-1004",
    service: "Smart TV Software Repair",
    customer: "Mahin Chowdhury",
    technician: "Rafiq Hasan",
    date: "Dec 04, 2026",
    status: "Cancelled",
    paymentStatus: "Refunded",
    amount: 35,
  },
  {
    id: "BK-1005",
    service: "Mobile Phone Battery Replacement",
    customer: "Sadia Rahman",
    technician: "Hasib Rahman",
    date: "Dec 03, 2026",
    status: "Completed",
    paymentStatus: "Paid",
    amount: 35,
  },
  {
    id: "BK-1006",
    service: "Samsung Galaxy Display Replacement",
    customer: "Arif Hossain",
    technician: "Nabil Hossain",
    date: "Dec 02, 2026",
    status: "Confirmed",
    paymentStatus: "Paid",
    amount: 95,
  },
];

const bookingStatusStyles: Record<BookingStatus, string> = {
  Pending: "bg-amber-100 text-amber-700",
  Confirmed: "bg-blue-100 text-blue-700",
  Completed: "bg-green-100 text-green-700",
  Cancelled: "bg-red-100 text-red-700",
};

const paymentStatusStyles: Record<PaymentStatus, string> = {
  Paid: "bg-green-100 text-green-700",
  Unpaid: "bg-gray-100 text-gray-600",
  Refunded: "bg-purple-100 text-purple-700",
  Processing: "bg-amber-100 text-amber-700",
};

export default function AllBookingsPage() {
  const [statusFilter, setStatusFilter] = useState("all");

  const filteredBookings = initialBookings.filter(
    (booking) =>
      statusFilter === "all" || booking.status === statusFilter
  );

  const pendingCount = initialBookings.filter(
    (booking) => booking.status === "Pending"
  ).length;

  const completedCount = initialBookings.filter(
    (booking) => booking.status === "Completed"
  ).length;

  const confirmedCount = initialBookings.filter(
    (booking) => booking.status === "Confirmed"
  ).length;

  return (
    <div className="space-y-7">
      {/* Page heading */}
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

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-[#EAE4DC] bg-white p-5">
          <p className="text-sm text-[#77716B]">Total Bookings</p>
          <h2 className="mt-2 text-3xl font-bold text-[#302820]">
            {initialBookings.length}
          </h2>
        </div>

        <div className="rounded-xl border border-[#EAE4DC] bg-white p-5">
          <p className="text-sm text-[#77716B]">Pending</p>
          <h2 className="mt-2 text-3xl font-bold text-amber-600">
            {pendingCount}
          </h2>
        </div>

        <div className="rounded-xl border border-[#EAE4DC] bg-white p-5">
          <p className="text-sm text-[#77716B]">Confirmed</p>
          <h2 className="mt-2 text-3xl font-bold text-blue-600">
            {confirmedCount}
          </h2>
        </div>

        <div className="rounded-xl border border-[#EAE4DC] bg-white p-5">
          <p className="text-sm text-[#77716B]">Completed</p>
          <h2 className="mt-2 text-3xl font-bold text-green-600">
            {completedCount}
          </h2>
        </div>
      </div>

      {/* Bookings table */}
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

          <div className="flex items-center gap-3">
            <label
              htmlFor="booking-status"
              className="whitespace-nowrap text-sm text-[#77716B]"
            >
              Filter status:
            </label>
            <select
              id="booking-status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-[#EAE4DC] bg-[#FFFCF7] px-3 py-2.5 text-sm text-[#302820] outline-none focus:border-[#98745B]"
            >
              <option value="all">All Bookings</option>
              <option value="Pending">Pending</option>
              <option value="Confirmed">Confirmed</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-275 text-left">
            <thead className="bg-[#FFF8EC] text-xs uppercase tracking-wide text-[#77716B]">
              <tr>
                <th className="px-5 py-4 font-semibold">Booking / Service</th>
                <th className="px-5 py-4 font-semibold">Customer</th>
                <th className="px-5 py-4 font-semibold">Technician</th>
                <th className="px-5 py-4 font-semibold">Date</th>
                <th className="px-5 py-4 font-semibold">Booking Status</th>
                <th className="px-5 py-4 font-semibold">Payment</th>
                <th className="px-5 py-4 font-semibold">Amount</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#F0EBE4]">
              {filteredBookings.map((booking) => (
                <tr key={booking.id} className="hover:bg-[#FFFCF7]">
                  <td className="px-5 py-4">
                    <p className="text-sm font-semibold text-[#302820]">
                      {booking.service}
                    </p>
                    <p className="mt-1 text-xs text-[#99918A]">
                      {booking.id}
                    </p>
                  </td>

                  <td className="px-5 py-4 text-sm text-[#302820]">
                    {booking.customer}
                  </td>

                  <td className="px-5 py-4 text-sm text-[#302820]">
                    {booking.technician}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-sm text-[#77716B]">
                    {booking.date}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${bookingStatusStyles[booking.status]}`}
                    >
                      {booking.status}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${paymentStatusStyles[booking.paymentStatus]}`}
                    >
                      {booking.paymentStatus}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-sm font-semibold text-[#302820]">
                    ${booking.amount.toFixed(2)}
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
          Showing {filteredBookings.length} of {initialBookings.length} bookings
        </div>
      </div>
    </div>
  );
}
