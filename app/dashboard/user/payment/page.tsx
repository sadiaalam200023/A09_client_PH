"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import {
  FiCreditCard,
  FiDollarSign,
  FiCalendar,
  FiHash,
  FiUser,
  FiTool,
  FiCheckCircle,
  FiFileText,
} from "react-icons/fi";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL;

type Payment = {
  _id: string;
  bookingId: string;
  serviceTitle: string;
  customerName: string;
  customerEmail: string;
  technicianName: string;
  technicianEmail: string;
  amount: number;
  currency: string;
  transactionId: string;
  stripeSessionId: string;
  paymentStatus: string;
  paidAt: string;
};

function formatAmount(amount: number, currency: string) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency?.toUpperCase() || "USD",
  }).format(Number(amount));
}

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

export default function CustomerPaymentsPage() {
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user;

  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isPending || !user?.email) return;

    let cancelled = false;

    const fetchPayments = async () => {
      try {
        const response = await fetch(
          `${API_URL}/customer/payments?email=${encodeURIComponent(
            user.email
          )}`,
          {
            cache: "no-store",
          }
        );

        const data = (await response.json()) as
          | Payment[]
          | { message?: string };

        if (!response.ok) {
          throw new Error(
            !Array.isArray(data)
              ? data.message || "Failed to fetch payment history."
              : "Failed to fetch payment history."
          );
        }

        if (!cancelled) {
          setPayments(Array.isArray(data) ? data : []);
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

    fetchPayments();

    return () => {
      cancelled = true;
    };
  }, [isPending, user?.email]);

  // Authentication loading
  if (isPending) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <span className="loading loading-spinner loading-lg text-[#98745B]"></span>
      </div>
    );
  }

  // Guest access
  if (!user?.email) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center px-4 text-center">
        <FiCreditCard className="mb-4 text-5xl text-[#98745B]" />

        <h2 className="text-xl font-bold text-[#302820]">
          Please Sign In
        </h2>

        <p className="mt-2 text-sm text-[#806047]">
          Sign in to view your payment history.
        </p>

        <Link
          href="/sign-in"
          className="btn mt-5 border-none bg-[#FFC928] text-[#302820] hover:bg-[#f0b900]"
        >
          Sign In
        </Link>
      </div>
    );
  }

  const totalPayments = payments.length;

  // All payment records currently store amounts in USD.
  const totalPaid = payments.reduce(
    (total, payment) => total + Number(payment.amount || 0),
    0
  );

  return (
    <div className="space-y-6">
      {/* Page Heading */}
      <div>
        <div className="mb-2 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-[#98745B]">
          <FiCreditCard />
          Payment Management
        </div>

        <h1 className="text-2xl font-bold text-[#302820] md:text-3xl">
          Payment History
        </h1>

        <p className="mt-2 text-sm text-[#806047]">
          View your completed payments and transaction details.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-[#E9DDCC] bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-[#806047]">
                Total Payments
              </p>

              <h2 className="mt-2 text-3xl font-bold text-[#302820]">
                {loading ? "..." : totalPayments}
              </h2>

              <p className="mt-1 text-xs text-[#98745B]">
                Successful transactions
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FFF3CC]">
              <FiCreditCard className="text-xl text-[#806047]" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[#E9DDCC] bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-[#806047]">
                Total Amount Paid
              </p>

              <h2 className="mt-2 text-3xl font-bold text-[#302820]">
                {loading ? "..." : formatAmount(totalPaid, "USD")}
              </h2>

              <p className="mt-1 text-xs text-[#98745B]">
                Total successful payments in USD
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FFF3CC]">
              <FiDollarSign className="text-xl text-[#806047]" />
            </div>
          </div>
        </div>
      </div>

      {/* Payment History */}
      <div className="overflow-hidden rounded-xl border border-[#E9DDCC] bg-white">
        <div className="flex flex-col gap-2 border-b border-[#E9DDCC] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-bold text-[#302820]">
              Transaction History
            </h2>

            <p className="mt-1 text-xs text-[#806047]">
              A record of all your successful payments.
            </p>
          </div>

          <div className="flex w-fit items-center gap-2 rounded-full bg-[#FFF3CC] px-3 py-1.5 text-xs font-semibold text-[#806047]">
            <FiCheckCircle />
            Paid Transactions
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex min-h-64 items-center justify-center">
            <span className="loading loading-spinner loading-lg text-[#98745B]"></span>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="p-8 text-center">
            <p className="font-medium text-red-600">{error}</p>

            <button
              onClick={() => window.location.reload()}
              className="btn mt-4 border-none bg-[#FFC928] text-[#302820]"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && payments.length === 0 && (
          <div className="flex min-h-72 flex-col items-center justify-center px-5 py-12 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#FFF3CC]">
              <FiFileText className="text-3xl text-[#98745B]" />
            </div>

            <h3 className="text-lg font-bold text-[#302820]">
              No Payments Yet
            </h3>

            <p className="mt-2 max-w-sm text-sm text-[#806047]">
              You havenot made any successful payments yet. Your completed
              repair payments will appear here.
            </p>

            <Link
              href="/dashboard/customer/bookings"
              className="btn mt-5 border-none bg-[#FFC928] text-[#302820] hover:bg-[#f0b900]"
            >
              View My Bookings
            </Link>
          </div>
        )}

        {/* Desktop Table */}
        {!loading && !error && payments.length > 0 && (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="table w-full">
                <thead>
                  <tr className="bg-[#FFF8EC] text-xs uppercase text-[#806047]">
                    <th className="py-4">Service</th>
                    <th>Technician</th>
                    <th>Amount</th>
                    <th>Transaction ID</th>
                    <th>Payment Date</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {payments.map((payment) => (
                    <tr
                      key={payment._id}
                      className="border-b border-[#F1E9DF] text-sm text-[#302820] hover:bg-[#FFFCF6]"
                    >
                      <td className="max-w-48 py-5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#FFF3CC]">
                            <FiTool className="text-lg text-[#806047]" />
                          </div>

                          <span className="font-semibold">
                            {payment.serviceTitle}
                          </span>
                        </div>
                      </td>

                      <td>
                        <div className="flex items-center gap-2">
                          <FiUser className="shrink-0 text-[#98745B]" />
                          {payment.technicianName}
                        </div>
                      </td>

                      <td className="font-bold">
                        {formatAmount(
                          payment.amount,
                          payment.currency
                        )}
                      </td>

                      <td className="max-w-48">
                        <div className="flex items-start gap-2">
                          <FiHash className="mt-0.5 shrink-0 text-[#98745B]" />

                          <span className="break-all text-xs text-[#806047]">
                            {payment.transactionId}
                          </span>
                        </div>
                      </td>

                      <td>
                        <div className="flex items-center gap-2 whitespace-nowrap">
                          <FiCalendar className="text-[#98745B]" />
                          {formatDate(payment.paidAt)}
                        </div>
                      </td>

                      <td>
                        <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700">
                          <FiCheckCircle />
                          Paid
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Payment Cards */}
            <div className="space-y-3 p-4 md:hidden">
              {payments.map((payment) => (
                <div
                  key={payment._id}
                  className="rounded-xl border border-[#E9DDCC] bg-[#FFFCF6] p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#FFF3CC]">
                        <FiTool className="text-lg text-[#806047]" />
                      </div>

                      <div className="min-w-0">
                        <h3 className="truncate font-semibold text-[#302820]">
                          {payment.serviceTitle}
                        </h3>

                        <p className="mt-1 text-xs text-[#806047]">
                          {payment.technicianName}
                        </p>
                      </div>
                    </div>

                    <span className="shrink-0 rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700">
                      Paid
                    </span>
                  </div>

                  <div className="my-4 flex items-center justify-between border-y border-[#E9DDCC] py-3">
                    <span className="text-sm text-[#806047]">
                      Amount Paid
                    </span>

                    <span className="text-lg font-bold text-[#302820]">
                      {formatAmount(
                        payment.amount,
                        payment.currency
                      )}
                    </span>
                  </div>

                  <div className="space-y-3 text-xs text-[#806047]">
                    <div className="flex items-start gap-2">
                      <FiHash className="mt-0.5 shrink-0" />

                      <div className="min-w-0">
                        <p className="font-medium">Transaction ID</p>
                        <p className="mt-1 break-all text-[#302820]">
                          {payment.transactionId}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <FiCalendar className="shrink-0" />

                      <span>
                        {formatDate(payment.paidAt)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}