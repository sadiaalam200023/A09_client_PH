
"use client";

import { useState } from "react";

type PaymentStatus = "Succeeded" | "Pending" | "Failed" | "Refunded";

type Payment = {
  id: string;
  customer: string;
  technician: string;
  service: string;
  amount: number;
  currency: string;
  stripePaymentIntentId: string;
  paymentDate: string;
  status: PaymentStatus;
};

const initialPayments: Payment[] = [
  {
    id: "PAY-1001",
    customer: "Nusrat Jahan",
    technician: "Rahim Ahmed",
    service: "iPhone Screen Replacement",
    amount: 85,
    currency: "USD",
    stripePaymentIntentId: "pi_sample_1001",
    paymentDate: "Dec 05, 2026",
    status: "Succeeded",
  },
  {
    id: "PAY-1002",
    customer: "Arif Hossain",
    technician: "Nabil Hossain",
    service: "Samsung Galaxy Display Replacement",
    amount: 95,
    currency: "USD",
    stripePaymentIntentId: "pi_sample_1002",
    paymentDate: "Dec 04, 2026",
    status: "Succeeded",
  },
  {
    id: "PAY-1003",
    customer: "Mahin Chowdhury",
    technician: "Rafiq Hasan",
    service: "Smart TV Software Repair",
    amount: 35,
    currency: "USD",
    stripePaymentIntentId: "pi_sample_1003",
    paymentDate: "Dec 04, 2026",
    status: "Refunded",
  },
  {
    id: "PAY-1004",
    customer: "Farhana Islam",
    technician: "Shahidul Islam",
    service: "Air Conditioner Installation",
    amount: 75,
    currency: "USD",
    stripePaymentIntentId: "pi_sample_1004",
    paymentDate: "Dec 06, 2026",
    status: "Pending",
  },
  {
    id: "PAY-1005",
    customer: "Sadia Rahman",
    technician: "Hasib Rahman",
    service: "Mobile Phone Battery Replacement",
    amount: 35,
    currency: "USD",
    stripePaymentIntentId: "pi_sample_1005",
    paymentDate: "Dec 03, 2026",
    status: "Succeeded",
  },
  {
    id: "PAY-1006",
    customer: "Tanvir Hasan",
    technician: "Sakib Ahmed",
    service: "Laptop Keyboard Replacement",
    amount: 45,
    currency: "USD",
    stripePaymentIntentId: "pi_sample_1006",
    paymentDate: "Dec 06, 2026",
    status: "Failed",
  },
];

const paymentStatusStyles: Record<PaymentStatus, string> = {
  Succeeded: "bg-green-100 text-green-700",
  Pending: "bg-amber-100 text-amber-700",
  Failed: "bg-red-100 text-red-700",
  Refunded: "bg-purple-100 text-purple-700",
};

export default function TransactionsPage() {
  const [payments] = useState<Payment[]>(initialPayments);
  const [statusFilter, setStatusFilter] = useState("all");

  // Revenue includes successful payments only.
  const totalRevenue = payments
    .filter((payment) => payment.status === "Succeeded")
    .reduce((total, payment) => total + payment.amount, 0);

  const successfulCount = payments.filter(
    (payment) => payment.status === "Succeeded"
  ).length;

  const refundedCount = payments.filter(
    (payment) => payment.status === "Refunded"
  ).length;

  const filteredPayments = payments.filter(
    (payment) =>
      statusFilter === "all" || payment.status === statusFilter
  );

  return (
    <div className="space-y-7">
      {/* Page heading */}
      <div>
        <p className="text-sm font-medium text-[#98745B]">
          Admin Dashboard / Transactions
        </p>
        <h1 className="mt-2 text-2xl font-bold text-[#302820] sm:text-3xl">
          Transactions
        </h1>
        <p className="mt-2 text-sm text-[#77716B]">
          Monitor customer payments processed through Stripe.
        </p>
      </div>

      {/* Revenue summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[#EAE4DC] bg-white p-5 sm:col-span-2">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm text-[#77716B]">
                Total Revenue
              </p>
              <h2 className="mt-2 text-3xl font-bold text-[#302820]">
                ${totalRevenue.toFixed(2)}
              </h2>
              <p className="mt-2 text-xs text-[#77716B]">
                From successful payments only
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FFF0C2] text-[#806047]">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.8}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 6v12m4-9.5c0-1.4-1.8-2.5-4-2.5s-4 1.1-4 2.5 1.8 2.5 4 2.5 4 1.1 4 2.5-1.8 2.5-4 2.5-4-1.1-4-2.5"
                />
              </svg>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[#EAE4DC] bg-white p-5">
          <p className="text-sm text-[#77716B]">
            Successful Payments
          </p>
          <h2 className="mt-2 text-3xl font-bold text-green-600">
            {successfulCount}
          </h2>
          <p className="mt-2 text-xs text-[#77716B]">
            {refundedCount} refunded payment(s)
          </p>
        </div>
      </div>

      {/* Payment records */}
      <div className="overflow-hidden rounded-xl border border-[#EAE4DC] bg-white">
        <div className="flex flex-col gap-4 border-b border-[#EAE4DC] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[#302820]">
              Payment Records
            </h2>
            <p className="mt-1 text-sm text-[#77716B]">
              Payments recorded from the Stripe checkout process.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <label
              htmlFor="payment-status"
              className="whitespace-nowrap text-sm text-[#77716B]"
            >
              Filter status:
            </label>
            <select
              id="payment-status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-[#EAE4DC] bg-[#FFFCF7] px-3 py-2.5 text-sm text-[#302820] outline-none focus:border-[#98745B]"
            >
              <option value="all">All Payments</option>
              <option value="Succeeded">Succeeded</option>
              <option value="Pending">Pending</option>
              <option value="Failed">Failed</option>
              <option value="Refunded">Refunded</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-287.5 text-left">
            <thead className="bg-[#FFF8EC] text-xs uppercase tracking-wide text-[#77716B]">
              <tr>
                <th className="px-5 py-4 font-semibold">Payment</th>
                <th className="px-5 py-4 font-semibold">Customer</th>
                <th className="px-5 py-4 font-semibold">Technician</th>
                <th className="px-5 py-4 font-semibold">Service</th>
                <th className="px-5 py-4 font-semibold">Amount</th>
                <th className="px-5 py-4 font-semibold">Stripe Payment ID</th>
                <th className="px-5 py-4 font-semibold">Payment Date</th>
                <th className="px-5 py-4 font-semibold">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#F0EBE4]">
              {filteredPayments.map((payment) => (
                <tr key={payment.id} className="hover:bg-[#FFFCF7]">
                  <td className="whitespace-nowrap px-5 py-4 text-sm font-semibold text-[#302820]">
                    {payment.id}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-sm text-[#302820]">
                    {payment.customer}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-sm text-[#302820]">
                    {payment.technician}
                  </td>

                  <td className="px-5 py-4 text-sm text-[#302820]">
                    {payment.service}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-sm font-semibold text-[#302820]">
                    ${payment.amount.toFixed(2)}
                  </td>

                  <td className="px-5 py-4">
                    <span className="whitespace-nowrap font-mono text-xs text-[#77716B]">
                      {payment.stripePaymentIntentId}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-sm text-[#77716B]">
                    {payment.paymentDate}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${paymentStatusStyles[payment.status]}`}
                    >
                      {payment.status}
                    </span>
                  </td>
                </tr>
              ))}

              {filteredPayments.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="px-5 py-12 text-center text-sm text-[#77716B]"
                  >
                    No payment records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-[#EAE4DC] px-5 py-4 text-sm text-[#77716B]">
          Showing {filteredPayments.length} of {payments.length} payments
        </div>
      </div>
    </div>
  );
}
