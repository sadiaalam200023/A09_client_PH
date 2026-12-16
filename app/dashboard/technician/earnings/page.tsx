"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { toast } from "react-toastify";
import {
  FiDollarSign,
  FiTrendingUp,
  FiCalendar,
  FiUser,
  FiTool,
  FiCreditCard,
  
  FiCheckCircle,
  FiHash,
} from "react-icons/fi";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

type EarningPayment = {
  _id: string;
  bookingId: string;
  serviceTitle: string;
  customerName: string;
  customerEmail: string;
  amount: number;
  currency: string;
  transactionId: string;
  paymentStatus: string;
  paidAt: string;
};

type EarningsResponse = {
  totalEarnings: number;
  totalPayments: number;
  payments: EarningPayment[];
};

function formatMoney(amount: number, currency = "usd") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency.toUpperCase(),
  }).format(Number(amount || 0));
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

export default function TechnicianEarningsPage() {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  const [payments, setPayments] = useState<EarningPayment[]>([]);
  const [totalEarnings, setTotalEarnings] = useState(0);
  const [totalPayments, setTotalPayments] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isPending || !user?.email) return;

    let cancelled = false;

    const fetchEarnings = async () => {
      try {
        const response = await fetch(
          `${API_URL}/technician/earnings?email=${encodeURIComponent(
            user.email
          )}`,
          {
            cache: "no-store",
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to fetch earnings."
          );
        }

        const earningsData = data as EarningsResponse;

        if (!cancelled) {
          setPayments(earningsData.payments || []);
          setTotalEarnings(earningsData.totalEarnings || 0);
          setTotalPayments(earningsData.totalPayments || 0);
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

    fetchEarnings();

    return () => {
      cancelled = true;
    };
  }, [isPending, user?.email]);

  // Demo withdrawal button: it does not transfer money.
  const handleWithdraw = () => {
    toast.info(
      "Withdrawal is a demo feature. Actual money transfers are not available yet."
    );
  };

  if (isPending) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <span className="loading loading-spinner loading-lg text-[#98745B]" />
      </div>
    );
  }

  if (!user?.email) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center px-4 text-center">
        <FiDollarSign className="mb-4 text-5xl text-[#98745B]" />

        <h2 className="text-xl font-bold text-[#302820]">
          Please Sign In
        </h2>

        <p className="mt-2 text-sm text-[#806047]">
          Sign in to view your earnings.
        </p>

        <Link
          href="/sign-in"
          className="btn mt-5 border-none bg-[#FFC928] text-[#302820]"
        >
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-[#98745B]">
            <FiTrendingUp />
            Technician Finance
          </div>

          <h1 className="text-2xl font-bold text-[#302820] md:text-3xl">
            My Earnings
          </h1>

          <p className="mt-2 text-sm text-[#806047]">
            Track your income from successfully completed and paid repair
            jobs.
          </p>
        </div>

        <div className="flex flex-col items-start gap-2 sm:items-end">
          <button
            type="button"
            onClick={handleWithdraw}
            className="btn flex items-center gap-2 border-none bg-[#FFC928] px-5 text-[#302820] hover:bg-[#f0b900]"
          >
            
            Withdraw Money
          </button>

          <span className="text-xs text-[#98745B]">
            Demo only — no actual withdrawal
          </span>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Total Earnings */}
        <div className="rounded-xl border border-[#E9DDCC] bg-white p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-[#806047]">
                Total Earnings
              </p>

              <h2 className="mt-3 text-3xl font-bold text-[#302820]">
                {loading ? "..." : formatMoney(totalEarnings)}
              </h2>

              <p className="mt-2 text-xs text-[#98745B]">
                Total successful payments received
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FFF3CC]">
              <FiDollarSign className="text-2xl text-[#806047]" />
            </div>
          </div>
        </div>

        {/* Paid Jobs */}
        <div className="rounded-xl border border-[#E9DDCC] bg-white p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-[#806047]">
                Paid Jobs
              </p>

              <h2 className="mt-3 text-3xl font-bold text-[#302820]">
                {loading ? "..." : totalPayments}
              </h2>

              <p className="mt-2 text-xs text-[#98745B]">
                Jobs with successful customer payments
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FFF3CC]">
              <FiCheckCircle className="text-2xl text-[#806047]" />
            </div>
          </div>
        </div>
      </div>

      {/* Earnings History */}
      <div className="overflow-hidden rounded-xl border border-[#E9DDCC] bg-white">
        <div className="flex flex-col gap-2 border-b border-[#E9DDCC] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-bold text-[#302820]">
              Earnings History
            </h2>

            <p className="mt-1 text-xs text-[#806047]">
              Details of payments received for your repair services.
            </p>
          </div>

          <div className="flex w-fit items-center gap-2 rounded-full bg-[#FFF3CC] px-3 py-1.5 text-xs font-semibold text-[#806047]">
            <FiCreditCard />
            Payment Records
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
          <div className="p-8 text-center">
            <p className="font-medium text-red-600">{error}</p>

            <button
              type="button"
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
              <FiDollarSign className="text-3xl text-[#98745B]" />
            </div>

            <h3 className="text-lg font-bold text-[#302820]">
              No Earnings Yet
            </h3>

            <p className="mt-2 max-w-sm text-sm text-[#806047]">
              Your earnings will appear here after customers successfully
              pay for your completed repair jobs.
            </p>

            <Link
              href="/dashboard/technician/requests"
              className="btn mt-5 border-none bg-[#FFC928] text-[#302820] hover:bg-[#f0b900]"
            >
              View Repair Requests
            </Link>
          </div>
        )}

        {/* Payments Table */}
        {!loading && !error && payments.length > 0 && (
          <>
            {/* Desktop */}
            <div className="hidden overflow-x-auto md:block">
              <table className="table w-full">
                <thead>
                  <tr className="bg-[#FFF8EC] text-xs uppercase text-[#806047]">
                    <th className="py-4">Service</th>
                    <th>Customer</th>
                    <th>Payment Date</th>
                    <th>Transaction ID</th>
                    <th>Amount Earned</th>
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
                          {payment.customerName}
                        </div>
                      </td>

                      <td>
                        <div className="flex items-center gap-2 whitespace-nowrap">
                          <FiCalendar className="text-[#98745B]" />
                          {formatDate(payment.paidAt)}
                        </div>
                      </td>

                      <td className="max-w-40">
                        <div className="flex items-start gap-2">
                          <FiHash className="mt-0.5 shrink-0 text-[#98745B]" />

                          <span className="break-all text-xs text-[#806047]">
                            {payment.transactionId}
                          </span>
                        </div>
                      </td>

                      <td className="font-bold text-[#302820]">
                        {formatMoney(
                          payment.amount,
                          payment.currency
                        )}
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

            {/* Mobile Cards */}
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
                          Customer: {payment.customerName}
                        </p>
                      </div>
                    </div>

                    <span className="shrink-0 rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700">
                      Paid
                    </span>
                  </div>

                  <div className="my-4 flex items-center justify-between border-y border-[#E9DDCC] py-3">
                    <span className="text-sm text-[#806047]">
                      Amount Earned
                    </span>

                    <span className="text-lg font-bold text-[#302820]">
                      {formatMoney(
                        payment.amount,
                        payment.currency
                      )}
                    </span>
                  </div>

                  <div className="space-y-3 text-xs text-[#806047]">
                    <div className="flex items-center gap-2">
                      <FiCalendar className="shrink-0" />
                      {formatDate(payment.paidAt)}
                    </div>

                    <div className="flex items-start gap-2">
                      <FiHash className="mt-0.5 shrink-0" />

                      <div className="min-w-0">
                        <p className="font-medium">Transaction ID</p>

                        <p className="mt-1 break-all text-[#302820]">
                          {payment.transactionId}
                        </p>
                      </div>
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