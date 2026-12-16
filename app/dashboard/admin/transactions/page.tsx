
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import {
  FiDollarSign,
  FiCreditCard,
  FiCalendar,
  FiHash,
  FiUser,
  FiTool,
  FiCheckCircle,
  FiFileText,
  FiShield,
} from "react-icons/fi";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL;

type Transaction = {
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

type TransactionsResponse = {
  payments: Transaction[];
  totalRevenue: number;
  totalTransactions: number;
};

function formatAmount(amount: number, currency = "usd") {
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

export default function AdminTransactionsPage() {
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user;

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [totalTransactions, setTotalTransactions] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isPending || !user?.email || user.role !== "admin") {
      return;
    }

    let cancelled = false;

    const fetchTransactions = async () => {
      try {
        setError("");

        const response = await fetch(
          `${API_URL}/admin/transactions`,
          {
            cache: "no-store",
          }
        );

        const data = (await response.json()) as
          | TransactionsResponse
          | { message?: string };

        if (!response.ok) {
          throw new Error(
            "message" in data
              ? data.message || "Failed to fetch transactions."
              : "Failed to fetch transactions."
          );
        }

        const result = data as TransactionsResponse;

        if (!cancelled) {
          setTransactions(result.payments || []);
          setTotalRevenue(result.totalRevenue || 0);
          setTotalTransactions(result.totalTransactions || 0);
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

    fetchTransactions();

    return () => {
      cancelled = true;
    };
  }, [isPending, user?.email, user?.role]);

  // Authentication loading
  if (isPending) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <span className="loading loading-spinner loading-lg text-[#98745B]" />
      </div>
    );
  }

  // Guest access
  if (!user?.email) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center px-4 text-center">
        <FiShield className="mb-4 text-5xl text-[#98745B]" />

        <h2 className="text-xl font-bold text-[#302820]">
          Please Sign In
        </h2>

        <p className="mt-2 text-sm text-[#806047]">
          Sign in to access admin transactions.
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

  // Admin-only page
  if (user.role !== "admin") {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center px-4 text-center">
        <FiShield className="mb-4 text-5xl text-red-500" />

        <h2 className="text-xl font-bold text-[#302820]">
          Access Denied
        </h2>

        <p className="mt-2 text-sm text-[#806047]">
          You do not have permission to view this page.
        </p>

        <Link
          href="/"
          className="btn mt-5 border-none bg-[#FFC928] text-[#302820]"
        >
          Back to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Heading */}
      <div>
        <div className="mb-2 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-[#98745B]">
          <FiCreditCard />
          Financial Management
        </div>

        <h1 className="text-2xl font-bold text-[#302820] md:text-3xl">
          Transactions
        </h1>

        <p className="mt-2 text-sm text-[#806047]">
          Monitor customer payments and platform revenue.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Total Revenue */}
        <div className="rounded-xl border border-[#E9DDCC] bg-white p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-[#806047]">
                Total Revenue
              </p>

              <h2 className="mt-3 text-3xl font-bold text-[#302820]">
                {loading ? "..." : formatAmount(totalRevenue)}
              </h2>

              <p className="mt-2 text-xs text-[#98745B]">
                From successful payments
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FFF3CC]">
              <FiDollarSign className="text-2xl text-[#806047]" />
            </div>
          </div>
        </div>

        {/* Total Transactions */}
        <div className="rounded-xl border border-[#E9DDCC] bg-white p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-[#806047]">
                Total Transactions
              </p>

              <h2 className="mt-3 text-3xl font-bold text-[#302820]">
                {loading ? "..." : totalTransactions}
              </h2>

              <p className="mt-2 text-xs text-[#98745B]">
                Payment records in the database
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FFF3CC]">
              <FiCreditCard className="text-2xl text-[#806047]" />
            </div>
          </div>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="overflow-hidden rounded-xl border border-[#E9DDCC] bg-white">
        <div className="flex flex-col gap-2 border-b border-[#E9DDCC] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-bold text-[#302820]">
              All Transactions
            </h2>

            <p className="mt-1 text-xs text-[#806047]">
              Complete payment records from all customers.
            </p>
          </div>

          <div className="flex w-fit items-center gap-2 rounded-full bg-[#FFF3CC] px-3 py-1.5 text-xs font-semibold text-[#806047]">
            <FiFileText />
            All Payment Records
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
        {!loading && !error && transactions.length === 0 && (
          <div className="flex min-h-72 flex-col items-center justify-center px-5 py-12 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#FFF3CC]">
              <FiCreditCard className="text-3xl text-[#98745B]" />
            </div>

            <h3 className="text-lg font-bold text-[#302820]">
              No Transactions Yet
            </h3>

            <p className="mt-2 max-w-sm text-sm text-[#806047]">
              Customer payments will appear here after successful
              transactions.
            </p>
          </div>
        )}

        {/* Desktop Table */}
        {!loading && !error && transactions.length > 0 && (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="table w-full">
                <thead>
                  <tr className="bg-[#FFF8EC] text-xs uppercase text-[#806047]">
                    <th className="py-4">Customer</th>
                    <th>Technician</th>
                    <th>Service</th>
                    <th>Amount</th>
                    <th>Transaction ID</th>
                    <th>Payment Date</th>
                  </tr>
                </thead>

                <tbody>
                  {transactions.map((transaction) => (
                    <tr
                      key={transaction._id}
                      className="border-b border-[#F1E9DF] text-sm text-[#302820] hover:bg-[#FFFCF6]"
                    >
                      {/* Customer */}
                      <td>
                        <div className="flex items-center gap-2">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FFF3CC]">
                            <FiUser className="text-[#806047]" />
                          </div>

                          <div className="min-w-0">
                            <p className="font-semibold">
                              {transaction.customerName}
                            </p>

                            <p className="max-w-36 truncate text-xs text-[#98745B]">
                              {transaction.customerEmail}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Technician */}
                      <td>
                        <div className="flex items-center gap-2">
                          <FiTool className="shrink-0 text-[#98745B]" />

                          <div className="min-w-0">
                            <p className="font-medium">
                              {transaction.technicianName}
                            </p>

                            <p className="max-w-36 truncate text-xs text-[#98745B]">
                              {transaction.technicianEmail}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Service */}
                      <td className="max-w-40 font-semibold">
                        {transaction.serviceTitle}
                      </td>

                      {/* Amount */}
                      <td className="whitespace-nowrap font-bold">
                        {formatAmount(
                          transaction.amount,
                          transaction.currency
                        )}
                      </td>

                      {/* Transaction ID */}
                      <td className="max-w-40">
                        <div className="flex items-start gap-2">
                          <FiHash className="mt-0.5 shrink-0 text-[#98745B]" />

                          <span className="break-all text-xs text-[#806047]">
                            {transaction.transactionId}
                          </span>
                        </div>
                      </td>

                      {/* Payment Date */}
                      <td>
                        <div className="flex items-center gap-2 whitespace-nowrap">
                          <FiCalendar className="text-[#98745B]" />

                          {formatDate(transaction.paidAt)}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="space-y-3 p-4 md:hidden">
              {transactions.map((transaction) => (
                <div
                  key={transaction._id}
                  className="rounded-xl border border-[#E9DDCC] bg-[#FFFCF6] p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="font-semibold text-[#302820]">
                        {transaction.serviceTitle}
                      </h3>

                      <p className="mt-1 text-lg font-bold text-[#302820]">
                        {formatAmount(
                          transaction.amount,
                          transaction.currency
                        )}
                      </p>
                    </div>

                    <span className="flex shrink-0 items-center gap-1 rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700">
                      <FiCheckCircle />
                      Paid
                    </span>
                  </div>

                  <div className="my-4 space-y-3 border-y border-[#E9DDCC] py-3 text-xs text-[#806047]">
                    <div className="flex items-start gap-2">
                      <FiUser className="mt-0.5 shrink-0" />

                      <div className="min-w-0">
                        <p className="font-medium">Customer</p>

                        <p className="mt-1 text-[#302820]">
                          {transaction.customerName}
                        </p>

                        <p className="break-all">
                          {transaction.customerEmail}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2">
                      <FiTool className="mt-0.5 shrink-0" />

                      <div className="min-w-0">
                        <p className="font-medium">Technician</p>

                        <p className="mt-1 text-[#302820]">
                          {transaction.technicianName}
                        </p>

                        <p className="break-all">
                          {transaction.technicianEmail}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2">
                      <FiHash className="mt-0.5 shrink-0" />

                      <div className="min-w-0">
                        <p className="font-medium">Transaction ID</p>

                        <p className="mt-1 break-all text-[#302820]">
                          {transaction.transactionId}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <FiCalendar className="shrink-0" />

                      {formatDate(transaction.paidAt)}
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