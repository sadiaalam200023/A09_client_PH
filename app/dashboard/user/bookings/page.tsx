

"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { toast } from "react-toastify";
import {
  FiCalendar,
  FiCheckCircle,
  FiCreditCard,
  FiX,
} from "react-icons/fi";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

type BookingStatus =
  | "requested"
  | "accepted"
  | "rejected"
  | "in-progress"
  | "completed"
  | "cancelled";

type Booking = {
  _id: string;
  serviceId: string;
  serviceTitle: string;
  serviceImage: string;
  category: string;
  basePrice: number;
  technicianName: string;
  technicianEmail: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  address: string;
  preferredDate: string;
  problemDescription: string;
  status: BookingStatus;
  finalAmount: number;
  paymentStatus: "unpaid" | "paid";
};

const statusStyles: Record<BookingStatus, string> = {
  requested: "bg-amber-100 text-amber-800",
  accepted: "bg-blue-100 text-blue-800",
  rejected: "bg-red-100 text-red-800",
  "in-progress": "bg-purple-100 text-purple-800",
  completed: "bg-green-100 text-green-800",
  cancelled: "bg-gray-100 text-gray-700",
};

const statusLabels: Record<BookingStatus, string> = {
  requested: "Requested",
  accepted: "Accepted",
  rejected: "Rejected",
  "in-progress": "In Progress",
  completed: "Completed",
  cancelled: "Cancelled",
};

export default function CustomerBookingsPage() {
  const { data: session, isPending } = authClient.useSession();

  const email = session?.user?.email;

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedBooking, setSelectedBooking] =
    useState<Booking | null>(null);

  const [cancelling, setCancelling] = useState(false);
  const [payingId, setPayingId] = useState<string | null>(null);

  // Fetch customer bookings
  const fetchBookings = useCallback(async () => {
    if (!email) {
      setBookings([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        `${API_URL}/customer/bookings?email=${encodeURIComponent(email)}`,
        { cache: "no-store" }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch bookings.");
      }

      const data: Booking[] = await response.json();

      setBookings(data);
    } catch (error) {
      console.error("Fetch bookings error:", error);
      toast.error("Could not load your bookings.");
    } finally {
      setLoading(false);
    }
  }, [email]);

  // Load bookings when the session becomes available
  useEffect(() => {
    if (isPending) return;

    let ignore = false;

    const loadBookings = async () => {
      try {
        if (!email) {
          await Promise.resolve();

          if (!ignore) {
            setBookings([]);
            setLoading(false);
          }

          return;
        }

        const response = await fetch(
          `${API_URL}/customer/bookings?email=${encodeURIComponent(email)}`,
          { cache: "no-store" }
        );

        if (!response.ok) {
          throw new Error("Failed to fetch bookings.");
        }

        const data: Booking[] = await response.json();

        if (!ignore) {
          setBookings(data);
        }
      } catch (error) {
        if (!ignore) {
          console.error("Fetch bookings error:", error);
          toast.error("Could not load your bookings.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadBookings();

    return () => {
      ignore = true;
    };
  }, [email, isPending]);

  // Cancel booking
  const handleCancel = async () => {
    if (!selectedBooking || !email) return;

    try {
      setCancelling(true);

      const response = await fetch(
        `${API_URL}/customer/bookings/${selectedBooking._id}/cancel`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to cancel booking."
        );
      }

      toast.success("Booking cancelled successfully.");

      setSelectedBooking(null);

      await fetchBookings();
    } catch (error) {
      console.error("Cancel booking error:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setCancelling(false);
    }
  };

  // Start Stripe Checkout
  const handlePayNow = async (booking: Booking) => {
    if (!email) return;

    try {
      setPayingId(booking._id);

      const response = await fetch(
        `${API_URL}/customer/bookings/${booking._id}/pay`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to start payment."
        );
      }

      if (!data.url) {
        throw new Error("Checkout URL was not returned.");
      }

      // Navigate to Stripe Checkout in the current tab
      window.open(data.url, "_self");
    } catch (error) {
      console.error("Payment error:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Payment could not be started."
      );

      setPayingId(null);
    }
  };

  // Format currency
  const formatPrice = (amount: number) => {
    return `৳${(amount ?? 0).toLocaleString("en-BD")}`;
  };

  // Format date
  const formatDate = (date: string) => {
    if (!date) return "Not specified";

    return new Date(date).toLocaleDateString("en-BD", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // Loading state
  if (isPending || loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <span className="loading loading-spinner loading-lg text-[#B8860B]" />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">

      {/* Page heading */}
      <div>
        <p className="mb-1 text-sm font-semibold tracking-wider text-[#98764D]">
          CUSTOMER DASHBOARD
        </p>

        <h1 className="text-2xl font-bold text-[#302820] sm:text-3xl">
          My Bookings
        </h1>

        <p className="mt-2 text-sm text-[#806047]">
          Track your repair requests and manage your bookings.
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">

        <div className="rounded-xl border border-[#E9DDCC] bg-white p-4">
          <p className="text-sm text-[#806047]">
            Total Bookings
          </p>

          <p className="mt-2 text-2xl font-bold text-[#302820]">
            {bookings.length}
          </p>
        </div>

        <div className="rounded-xl border border-[#E9DDCC] bg-white p-4">
          <p className="text-sm text-[#806047]">
            Active Bookings
          </p>

          <p className="mt-2 text-2xl font-bold text-[#302820]">
            {
              bookings.filter((booking) =>
                ["requested", "accepted", "in-progress"].includes(
                  booking.status
                )
              ).length
            }
          </p>
        </div>

        <div className="col-span-2 rounded-xl border border-[#E9DDCC] bg-white p-4 sm:col-span-1">
          <p className="text-sm text-[#806047]">
            Completed
          </p>

          <p className="mt-2 text-2xl font-bold text-[#302820]">
            {
              bookings.filter(
                (booking) => booking.status === "completed"
              ).length
            }
          </p>
        </div>

      </div>

      {/* Empty state */}
      {bookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D8C5AA] bg-white px-5 py-16 text-center">

          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#FFF3D1]">
            <FiCalendar className="text-2xl text-[#A47718]" />
          </div>

          <h2 className="text-lg font-bold text-[#302820]">
            No bookings yet
          </h2>

          <p className="mt-2 text-sm text-[#806047]">
            Your repair service bookings will appear here.
          </p>

          <Link
            href="/services"
            className="mt-5 inline-block rounded-lg bg-[#FFC928] px-5 py-3 text-sm font-semibold text-[#302820] hover:bg-[#F0B900]"
          >
            Browse Services
          </Link>

        </div>
      ) : (
        <>
          {/* DESKTOP TABLE */}
          <div className="hidden overflow-hidden rounded-2xl border border-[#E9DDCC] bg-white lg:block">

            <div className="overflow-x-auto">
              <table className="table w-full">

                <thead className="bg-[#FFF8EC] text-[#806047]">
                  <tr>
                    <th className="py-4">Service</th>
                    <th>Technician</th>
                    <th>Preferred Date</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Payment</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {bookings.map((booking) => (
                    <tr
                      key={booking._id}
                      className="hover:bg-[#FFFCF5]"
                    >

                      {/* Service */}
                      <td>
                        <div className="flex min-w-47.5 items-center gap-3">

                          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-[#FFF3D1]">

                            {booking.serviceImage ? (
                              <Image
                                src={booking.serviceImage}
                                alt={booking.serviceTitle}
                                fill
                                unoptimized
                                className="object-cover"
                              />
                            ) : (
                              <div className="flex h-full items-center justify-center">
                                <FiCreditCard />
                              </div>
                            )}

                          </div>

                          <div>
                            <p className="font-semibold text-[#302820]">
                              {booking.serviceTitle}
                            </p>

                            <p className="text-xs text-[#806047]">
                              {booking.category}
                            </p>
                          </div>

                        </div>
                      </td>

                      {/* Technician */}
                      <td>
                        {booking.technicianName || "Not assigned"}
                      </td>

                      {/* Preferred date */}
                      <td>
                        {formatDate(booking.preferredDate)}
                      </td>

                      {/* Amount */}
                      <td>
                        <p className="font-semibold text-[#302820]">
                          {formatPrice(
                            booking.finalAmount ?? booking.basePrice
                          )}
                        </p>

                        <p className="text-xs text-[#806047]">
                          Base: {formatPrice(booking.basePrice)}
                        </p>
                      </td>

                      {/* Booking status */}
                      <td>
                        <span
                          className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyles[booking.status]}`}
                        >
                          {statusLabels[booking.status]}
                        </span>
                      </td>

                      {/* Payment status */}
                      <td>
                        <span
                          className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                            booking.paymentStatus === "paid"
                              ? "bg-green-100 text-green-800"
                              : "bg-orange-100 text-orange-800"
                          }`}
                        >
                          {booking.paymentStatus === "paid"
                            ? "Paid"
                            : "Unpaid"}
                        </span>
                      </td>

                      {/* Actions */}
                      <td>
                        <div className="flex min-w-27.5 flex-col items-start gap-2">

                          {booking.status === "requested" && (
                            <button
                              onClick={() =>
                                setSelectedBooking(booking)
                              }
                              className="text-sm font-semibold text-red-600 hover:underline"
                            >
                              Cancel
                            </button>
                          )}

                          {booking.status === "completed" &&
                            booking.paymentStatus === "unpaid" && (
                              <button
                                onClick={() =>
                                  handlePayNow(booking)
                                }
                                disabled={payingId === booking._id}
                                className="rounded-lg bg-[#FFC928] px-3 py-2 text-xs font-bold text-[#302820] hover:bg-[#F0B900] disabled:opacity-60"
                              >
                                {payingId === booking._id
                                  ? "Loading..."
                                  : "Pay Now"}
                              </button>
                            )}

                          {booking.paymentStatus === "paid" && (
                            <span className="flex items-center gap-1 text-sm font-semibold text-green-700">
                              <FiCheckCircle />
                              Paid
                            </span>
                          )}

                        </div>
                      </td>

                    </tr>
                  ))}
                </tbody>

              </table>
            </div>
          </div>

          {/* MOBILE CARDS */}
          <div className="space-y-4 lg:hidden">

            {bookings.map((booking) => (
              <div
                key={booking._id}
                className="overflow-hidden rounded-2xl border border-[#E9DDCC] bg-white"
              >

                {/* Service information */}
                <div className="flex gap-3 border-b border-[#F0E7DA] p-4">

                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#FFF3D1]">

                    {booking.serviceImage ? (
                      <Image
                        src={booking.serviceImage}
                        alt={booking.serviceTitle}
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <FiCreditCard />
                      </div>
                    )}

                  </div>

                  <div className="min-w-0 flex-1">

                    <h2 className="font-bold text-[#302820]">
                      {booking.serviceTitle}
                    </h2>

                    <p className="mt-1 text-sm text-[#806047]">
                      {booking.technicianName || "Technician not assigned"}
                    </p>

                    <p className="mt-1 text-sm text-[#806047]">
                      <FiCalendar className="mr-1 inline" />
                      {formatDate(booking.preferredDate)}
                    </p>

                  </div>
                </div>

                {/* Booking details */}
                <div className="space-y-3 p-4">

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm text-[#806047]">
                      Booking Status
                    </span>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[booking.status]}`}
                    >
                      {statusLabels[booking.status]}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm text-[#806047]">
                      Payment
                    </span>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        booking.paymentStatus === "paid"
                          ? "bg-green-100 text-green-800"
                          : "bg-orange-100 text-orange-800"
                      }`}
                    >
                      {booking.paymentStatus === "paid"
                        ? "Paid"
                        : "Unpaid"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm text-[#806047]">
                      Address
                    </span>

                    <span className="max-w-[65%] text-right text-sm text-[#302820]">
                      {booking.address || "Not provided"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between border-t border-[#F0E7DA] pt-3">

                    <div>
                      <p className="text-xs text-[#806047]">
                        Final Amount
                      </p>

                      <p className="text-lg font-bold text-[#302820]">
                        {formatPrice(
                          booking.finalAmount ?? booking.basePrice
                        )}
                      </p>

                      <p className="text-xs text-[#806047]">
                        Base: {formatPrice(booking.basePrice)}
                      </p>
                    </div>

                    <div className="flex flex-col items-end gap-2">

                      {booking.status === "requested" && (
                        <button
                          onClick={() =>
                            setSelectedBooking(booking)
                          }
                          className="text-sm font-semibold text-red-600 hover:underline"
                        >
                          Cancel Booking
                        </button>
                      )}

                      {booking.status === "completed" &&
                        booking.paymentStatus === "unpaid" && (
                          <button
                            onClick={() => handlePayNow(booking)}
                            disabled={payingId === booking._id}
                            className="rounded-lg bg-[#FFC928] px-4 py-2 text-sm font-bold text-[#302820] disabled:opacity-60"
                          >
                            {payingId === booking._id
                              ? "Loading..."
                              : "Pay Now"}
                          </button>
                        )}

                      {booking.paymentStatus === "paid" && (
                        <span className="flex items-center gap-1 text-sm font-semibold text-green-700">
                          <FiCheckCircle />
                          Paid
                        </span>
                      )}

                    </div>
                  </div>

                </div>
              </div>
            ))}

          </div>
        </>
      )}

      {/* CANCEL CONFIRMATION MODAL */}
      {selectedBooking && (
        <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/50 p-4">

          <div className="w-full max-w-md rounded-2xl bg-white p-6">

            <div className="mb-4 flex items-center justify-between">

              <h2 className="text-xl font-bold text-[#302820]">
                Cancel Booking?
              </h2>

              <button
                onClick={() => setSelectedBooking(null)}
                disabled={cancelling}
                className="rounded-full p-2 hover:bg-gray-100"
                aria-label="Close"
              >
                <FiX />
              </button>

            </div>

            <p className="text-sm leading-6 text-[#806047]">
              Are you sure you want to cancel your booking for{" "}
              <strong className="text-[#302820]">
                {selectedBooking.serviceTitle}
              </strong>
              ? This action cannot be undone.
            </p>

            <div className="mt-6 flex justify-end gap-3">

              <button
                onClick={() => setSelectedBooking(null)}
                disabled={cancelling}
                className="rounded-lg border border-[#E9DDCC] px-4 py-2.5 text-sm font-semibold text-[#302820] hover:bg-[#FFF8EC]"
              >
                Keep Booking
              </button>

              <button
                onClick={handleCancel}
                disabled={cancelling}
                className="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {cancelling ? "Cancelling..." : "Yes, Cancel"}
              </button>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}
