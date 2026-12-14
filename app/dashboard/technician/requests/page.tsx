
"use client";

import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { toast } from "react-toastify";
import {
  FaCheck,
  FaTimes,
  FaPlay,
  FaCheckCircle,
  FaClock,
  FaBan,
  FaClipboardList,
  FaPhone,
  FaMapMarkerAlt,
  FaCalendarAlt,
  FaUser,
} from "react-icons/fa";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type BookingStatus =
  | "requested"
  | "accepted"
  | "in-progress"
  | "completed"
  | "rejected"
  | "cancelled";

type Booking = {
  _id: string;
  serviceId: string;
  serviceTitle: string;
  serviceImage: string;
  category: string;
  basePrice: number;
  finalAmount: number;
  paymentStatus: "paid" | "unpaid";
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  address: string;
  preferredDate: string;
  problemDescription: string;
  status: BookingStatus;
};

const filters = [
  { label: "All", value: "All" },
  { label: "Requested", value: "requested" },
  { label: "Accepted", value: "accepted" },
  { label: "In Progress", value: "in-progress" },
  { label: "Completed", value: "completed" },
  { label: "Rejected", value: "rejected" },
  { label: "Cancelled", value: "cancelled" },
];

async function getTechnicianRequests(
  email: string,
  status: string
): Promise<Booking[]> {
  const response = await fetch(
    `${API_URL}/technician/requests?email=${encodeURIComponent(
      email
    )}&status=${encodeURIComponent(status)}`,
    { cache: "no-store" }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch booking requests.");
  }

  return response.json();
}

export default function TechnicianRequestsPage() {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  const [requests, setRequests] = useState<Booking[]>([]);
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [completingBooking, setCompletingBooking] =
    useState<Booking | null>(null);
  const [finalAmount, setFinalAmount] = useState("");

  // Fetch requests when the user or selected filter changes
  useEffect(() => {
    if (isPending || !user?.email) return;

    let cancelled = false;

    const loadRequests = async () => {
      try {
        const data = await getTechnicianRequests(
          user.email,
          selectedStatus
        );

        if (!cancelled) {
          setRequests(data);
        }
      } catch (error) {
        if (!cancelled) {
          console.error("Fetch requests error:", error);
          toast.error("Could not load booking requests.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadRequests();

    return () => {
      cancelled = true;
    };
  }, [isPending, user?.email, selectedStatus]);

  // Refresh requests after an action
  const fetchRequests = async () => {
    if (!user?.email) return;

    try {
      const data = await getTechnicianRequests(
        user.email,
        selectedStatus
      );

      setRequests(data);
    } catch (error) {
      console.error("Fetch requests error:", error);
      toast.error("Could not refresh booking requests.");
    }
  };

  // Update booking status
  const updateBookingStatus = async (
    booking: Booking,
    newStatus: BookingStatus,
    amount?: number
  ) => {
    if (!user?.email || busyId) return;

    try {
      setBusyId(booking._id);

      const body: {
        technicianEmail: string;
        status: BookingStatus;
        finalAmount?: number;
      } = {
        technicianEmail: user.email,
        status: newStatus,
      };

      if (newStatus === "completed" && amount !== undefined) {
        body.finalAmount = amount;
      }

      const response = await fetch(
        `${API_URL}/technician/requests/${booking._id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(body),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Could not update booking.");
      }

      const messages: Record<BookingStatus, string> = {
        requested: "Booking request updated.",
        accepted: "Booking request accepted.",
        rejected: "Booking request rejected.",
        "in-progress": "Work started successfully.",
        completed: "Job marked as completed.",
        cancelled: "Booking cancelled.",
      };

      toast.success(messages[newStatus]);

      setCompletingBooking(null);
      setFinalAmount("");

      await fetchRequests();
    } catch (error) {
      console.error("Update booking error:", error);

      toast.error(
        error instanceof Error ? error.message : "Could not update booking."
      );
    } finally {
      setBusyId(null);
    }
  };

  const openCompletionModal = (booking: Booking) => {
    setCompletingBooking(booking);
    setFinalAmount(String(booking.basePrice));
  };

  const handleComplete = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!completingBooking) return;

    const amount = Number(finalAmount);

    if (!Number.isFinite(amount) || amount <= 0) {
      toast.error("Please enter a valid final amount greater than zero.");
      return;
    }

    await updateBookingStatus(completingBooking, "completed", amount);
  };

  // Format preferred date
  const formatDate = (date: string) => {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not specified";
    }

    return parsedDate.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Status badge
  const getStatusBadge = (status: BookingStatus) => {
    const styles: Record<BookingStatus, string> = {
      requested: "bg-yellow-100 text-yellow-800",
      accepted: "bg-blue-100 text-blue-700",
      "in-progress": "bg-purple-100 text-purple-700",
      completed: "bg-green-100 text-green-700",
      rejected: "bg-red-100 text-red-700",
      cancelled: "bg-gray-100 text-gray-700",
    };

    const labels: Record<BookingStatus, string> = {
      requested: "Requested",
      accepted: "Accepted",
      "in-progress": "In Progress",
      completed: "Completed",
      rejected: "Rejected",
      cancelled: "Cancelled",
    };

    const icons: Record<BookingStatus, React.ReactNode> = {
      requested: <FaClock />,
      accepted: <FaCheckCircle />,
      "in-progress": <FaPlay />,
      completed: <FaCheckCircle />,
      rejected: <FaBan />,
      cancelled: <FaTimes />,
    };

    return (
      <span
        className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${styles[status]}`}
      >
        {icons[status]}
        {labels[status]}
      </span>
    );
  };

  // Payment badge
  const getPaymentBadge = (booking: Booking) => {
    if (booking.status !== "completed") {
      return <span className="text-xs text-[#A69A8B]">—</span>;
    }

    return (
      <span
        className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${
          booking.paymentStatus === "paid"
            ? "bg-green-100 text-green-700"
            : "bg-orange-100 text-orange-700"
        }`}
      >
        {booking.paymentStatus === "paid" ? "Paid" : "Unpaid"}
      </span>
    );
  };

  // Booking actions - reused in desktop table and mobile cards
  const renderActions = (booking: Booking) => {
    const isBusy = busyId === booking._id;
    const isAnyBusy = busyId !== null;

    return (
      <div className="flex min-w-36 flex-col gap-2">
        {booking.status === "requested" && (
          <>
            <button
              type="button"
              disabled={isAnyBusy}
              onClick={() => updateBookingStatus(booking, "accepted")}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-600 px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isBusy ? (
                <span className="loading loading-spinner loading-xs" />
              ) : (
                <FaCheck />
              )}
              Accept
            </button>

            <button
              type="button"
              disabled={isAnyBusy}
              onClick={() => updateBookingStatus(booking, "rejected")}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <FaTimes />
              Reject
            </button>
          </>
        )}

        {booking.status === "accepted" && (
          <button
            type="button"
            disabled={isAnyBusy}
            onClick={() => updateBookingStatus(booking, "in-progress")}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#806047] px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-[#65472F] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isBusy ? (
              <span className="loading loading-spinner loading-xs" />
            ) : (
              <FaPlay />
            )}
            Start Work
          </button>
        )}

        {booking.status === "in-progress" && (
          <button
            type="button"
            onClick={() => openCompletionModal(booking)}
            disabled={isAnyBusy}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-600 px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <FaCheckCircle />
            Mark Completed
          </button>
        )}

        {["completed", "rejected", "cancelled"].includes(booking.status) && (
          <span className="text-xs text-[#A69A8B]">
            No actions available
          </span>
        )}
      </div>
    );
  };

  // Loading and authentication checks
  if (isPending) {
    return (
      <div className="p-8 text-center text-[#806047]">
        Loading booking requests...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="p-8 text-center text-[#806047]">
        Please sign in to view booking requests.
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center gap-3 text-[#806047]">
        <span className="loading loading-spinner loading-md" />
        Loading booking requests...
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#FFF8EC] px-3 py-5 sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* PAGE HEADER */}
        <div className="mb-6 sm:mb-8">
          <p className="text-xs font-semibold tracking-wider text-[#98745B] sm:text-sm">
            TECHNICIAN PANEL
          </p>

          <h1 className="mt-2 text-2xl font-bold text-[#302820] sm:text-3xl">
            Manage Requests
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#77716B] sm:text-base">
            View and manage customer booking requests for your services.
          </p>
        </div>

        {/* STATUS FILTERS */}
        <div className="mb-6">
          <div className="flex flex-wrap gap-2">
            {filters.map((filter) => (
              <button
                key={filter.value}
                type="button"
                onClick={() => setSelectedStatus(filter.value)}
                className={`rounded-lg px-3 py-2 text-xs font-semibold transition sm:px-4 sm:text-sm ${
                  selectedStatus === filter.value
                    ? "bg-[#FFC928] text-[#302820]"
                    : "border border-[#E9DDCC] bg-white text-[#806047] hover:bg-[#FFF3CE]"
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>

        {/* REQUEST COUNT */}
        <div className="mb-5 flex items-center gap-3 rounded-xl border border-[#E9DDCC] bg-white p-4 sm:p-5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#FFF3CE] text-xl text-[#806047]">
            <FaClipboardList />
          </div>

          <div>
            <p className="text-xs text-[#806047] sm:text-sm">
              {selectedStatus === "All"
                ? "Total Requests"
                : `${
                    filters.find((f) => f.value === selectedStatus)?.label
                  } Requests`}
            </p>

            <p className="text-2xl font-bold text-[#302820]">
              {requests.length}
            </p>
          </div>
        </div>

        {/* REQUESTS */}
        <div className="overflow-hidden rounded-xl border border-[#E9DDCC] bg-white">
          {requests.length === 0 ? (
            <div className="px-5 py-12 text-center sm:py-16">
              <FaClipboardList className="mx-auto text-4xl text-[#C8B69F]" />

              <h2 className="mt-4 text-lg font-bold text-[#302820] sm:text-xl">
                No booking requests found
              </h2>

              <p className="mt-2 text-sm text-[#77716B]">
                There are currently no requests in this category.
              </p>
            </div>
          ) : (
            <>
              {/* DESKTOP TABLE */}
              <div className="hidden lg:block">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[1200px] text-left">
                    <thead className="bg-[#FAF1E3] text-sm text-[#806047]">
                      <tr>
                        <th className="p-4">Customer</th>
                        <th className="p-4">Service</th>
                        <th className="p-4">Contact</th>
                        <th className="p-4">Address</th>
                        <th className="p-4">Preferred Date</th>
                        <th className="p-4">Problem Description</th>
                        <th className="p-4">Status</th>
                        <th className="p-4">Payment</th>
                        <th className="p-4">Actions</th>
                      </tr>
                    </thead>

                    <tbody>
                      {requests.map((booking) => (
                        <tr
                          key={booking._id}
                          className="border-t border-[#E9DDCC] align-top"
                        >
                          <td className="p-4">
                            <p className="font-semibold text-[#302820]">
                              {booking.customerName}
                            </p>
                            <p className="mt-1 text-xs text-[#77716B]">
                              {booking.customerEmail}
                            </p>
                          </td>

                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              <img
                                src={booking.serviceImage}
                                alt={booking.serviceTitle}
                                className="h-12 w-12 shrink-0 rounded-lg border border-[#E9DDCC] object-cover"
                              />

                              <div>
                                <p className="max-w-40 font-semibold text-[#302820]">
                                  {booking.serviceTitle}
                                </p>
                                <p className="mt-1 text-xs text-[#77716B]">
                                  {booking.category}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="p-4 text-sm text-[#806047]">
                            {booking.customerPhone}
                          </td>

                          <td className="max-w-42.5 p-4 text-sm text-[#806047]">
                            {booking.address}
                          </td>

                          <td className="whitespace-nowrap p-4 text-sm text-[#806047]">
                            {formatDate(booking.preferredDate)}
                          </td>

                          <td className="max-w-47.5 p-4 text-sm text-[#806047]">
                            {booking.problemDescription}
                          </td>

                          <td className="p-4">
                            {getStatusBadge(booking.status)}
                          </td>

                          <td className="p-4">
                            {getPaymentBadge(booking)}
                          </td>

                          <td className="p-4">
                            {renderActions(booking)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* MOBILE AND TABLET CARDS */}
              <div className="space-y-4 p-3 lg:hidden sm:p-5">
                {requests.map((booking) => (
                  <article
                    key={booking._id}
                    className="overflow-hidden rounded-xl border border-[#E9DDCC] bg-white"
                  >
                    {/* CARD SERVICE HEADER */}
                    <div className="flex gap-3 bg-[#FAF1E3] p-3 sm:p-4">
                      <img
                        src={booking.serviceImage}
                        alt={booking.serviceTitle}
                        className="h-16 w-16 shrink-0 rounded-lg border border-[#E9DDCC] object-cover sm:h-20 sm:w-20"
                      />

                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-[#98745B]">
                          {booking.category}
                        </p>

                        <h2 className="mt-1 `wrap-break-words` text-sm font-bold text-[#302820] sm:text-base">
                          {booking.serviceTitle}
                        </h2>

                        <p className="mt-1 text-xs text-[#806047]">
                          Base Price: ৳
                          {booking.basePrice.toLocaleString("en-BD")}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-4 p-3 sm:p-4">
                      {/* CUSTOMER */}
                      <div>
                        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#98745B]">
                          Customer Details
                        </p>

                        <div className="flex items-start gap-2 text-sm text-[#302820]">
                          <FaUser className="mt-1 shrink-0 text-[#98745B]" />
                          <div className="min-w-0">
                            <p className="font-semibold">
                              {booking.customerName}
                            </p>
                            <p className="break-all text-xs text-[#77716B]">
                              {booking.customerEmail}
                            </p>
                          </div>
                        </div>

                        <div className="mt-2 flex items-center gap-2 text-sm text-[#806047]">
                          <FaPhone className="shrink-0" />
                          <a
                            href={`tel:${booking.customerPhone}`}
                            className="break-all hover:text-[#302820]"
                          >
                            {booking.customerPhone}
                          </a>
                        </div>
                      </div>

                      <div className="border-t border-[#E9DDCC]" />

                      {/* BOOKING DETAILS */}
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <p className="mb-1 text-xs font-semibold text-[#98745B]">
                            <FaMapMarkerAlt className="mr-1 inline" />
                            Address
                          </p>
                          <p className="`wrap-break-words` text-sm leading-5 text-[#806047]">
                            {booking.address}
                          </p>
                        </div>

                        <div>
                          <p className="mb-1 text-xs font-semibold text-[#98745B]">
                            <FaCalendarAlt className="mr-1 inline" />
                            Preferred Date
                          </p>
                          <p className="text-sm text-[#806047]">
                            {formatDate(booking.preferredDate)}
                          </p>
                        </div>
                      </div>

                      {/* PROBLEM DESCRIPTION */}
                      <div>
                        <p className="mb-1 text-xs font-semibold text-[#98745B]">
                          Problem Description
                        </p>
                        <p className="`wrap-break-words` text-sm leading-6 text-[#806047]">
                          {booking.problemDescription || "No description provided."}
                        </p>
                      </div>

                      <div className="border-t border-[#E9DDCC]" />

                      {/* STATUS AND PAYMENT */}
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="mb-1.5 text-xs text-[#98745B]">
                            Booking Status
                          </p>
                          {getStatusBadge(booking.status)}
                        </div>

                        <div>
                          <p className="mb-1.5 text-xs text-[#98745B]">
                            Payment
                          </p>
                          {getPaymentBadge(booking)}
                        </div>
                      </div>

                      {/* ACTIONS */}
                      <div className="border-t border-[#E9DDCC] pt-3">
                        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#98745B]">
                          Actions
                        </p>

                        {renderActions(booking)}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* COMPLETE JOB MODAL */}
      {completingBooking && (
        <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/50 p-3 sm:p-5">
          <div className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-xl bg-white p-4 sm:p-6">
            <div className="mb-5 flex items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-[#302820] sm:text-xl">
                Complete Job
              </h2>

              <button
                type="button"
                disabled={busyId !== null}
                onClick={() => setCompletingBooking(null)}
                className="rounded-lg p-2 text-[#806047] transition hover:bg-[#FFF3CE] hover:text-[#302820] disabled:opacity-50"
                aria-label="Close modal"
              >
                <FaTimes size={20} />
              </button>
            </div>

            <p className="text-sm leading-6 text-[#77716B]">
              Enter the final amount charged for this repair.
            </p>

            <div className="mt-4 rounded-lg bg-[#FFF8EC] p-4">
              <p className="`wrap-break-words` text-sm font-semibold text-[#302820]">
                {completingBooking.serviceTitle}
              </p>

              <p className="mt-1 text-xs text-[#806047]">
                Customer: {completingBooking.customerName}
              </p>

              <p className="mt-2 text-sm text-[#806047]">
                Original Base Price: ৳
                {completingBooking.basePrice.toLocaleString("en-BD")}
              </p>
            </div>

            <form onSubmit={handleComplete} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="finalAmount"
                  className="mb-2 block text-sm font-semibold text-[#302820]"
                >
                  Final Amount (৳)
                </label>

                <input
                  id="finalAmount"
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={finalAmount}
                  onChange={(e) => setFinalAmount(e.target.value)}
                  required
                  disabled={busyId !== null}
                  className="input input-bordered w-full border-[#E9DDCC] bg-white text-[#302820] outline-none focus:border-[#FFC928]"
                />
              </div>

              <p className="text-xs leading-5 text-[#806047]">
                This amount will be saved as the final amount for this booking.
              </p>

              <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end sm:gap-3">
                <button
                  type="button"
                  disabled={busyId !== null}
                  onClick={() => setCompletingBooking(null)}
                  className="w-full rounded-lg border border-[#E9DDCC] px-4 py-3 text-sm font-semibold text-[#806047] transition hover:bg-[#FFF8EC] disabled:opacity-50 sm:w-auto"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={busyId !== null}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#FFC928] px-4 py-3 text-sm font-bold text-[#302820] transition hover:bg-[#f0b900] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                  {busyId === completingBooking._id ? (
                    <>
                      <span className="loading loading-spinner loading-xs" />
                      Saving...
                    </>
                  ) : (
                    "Confirm Completion"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
