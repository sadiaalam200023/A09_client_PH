
"use client";

import { useState } from "react";

type ApprovalStatus = "pending" | "approved" | "rejected";

type Service = {
  id: number;
  title: string;
  category: string;
  technicianName: string;
  technicianEmail: string;
  basePrice: number;
  serviceMode: string;
  submittedDate: string;
  approvalStatus: ApprovalStatus;
};

const initialServices: Service[] = [
  {
    id: 1,
    title: "Laptop Keyboard Replacement",
    category: "Laptop & PC",
    technicianName: "Rahim Ahmed",
    technicianEmail: "rahim@gmail.com",
    basePrice: 45,
    serviceMode: "Shop Drop-off",
    submittedDate: "Dec 05, 2026",
    approvalStatus: "pending",
  },
  {
    id: 2,
    title: "Air Conditioner Installation",
    category: "AC",
    technicianName: "Shahidul Islam",
    technicianEmail: "shahidul@gmail.com",
    basePrice: 75,
    serviceMode: "Home Visit",
    submittedDate: "Dec 04, 2026",
    approvalStatus: "pending",
  },
  {
    id: 3,
    title: "Smart TV Software Repair",
    category: "TV",
    technicianName: "Rafiq Hasan",
    technicianEmail: "rafiq@gmail.com",
    basePrice: 35,
    serviceMode: "Home Visit",
    submittedDate: "Dec 03, 2026",
    approvalStatus: "approved",
  },
  {
    id: 4,
    title: "iPhone Screen Replacement",
    category: "Smartphone",
    technicianName: "Sakib Ahmed",
    technicianEmail: "sakib@gmail.com",
    basePrice: 85,
    serviceMode: "Shop Drop-off",
    submittedDate: "Dec 02, 2026",
    approvalStatus: "rejected",
  },
  {
    id: 5,
    title: "Refrigerator Repair",
    category: "Refrigerator",
    technicianName: "Hasib Rahman",
    technicianEmail: "hasib@gmail.com",
    basePrice: 60,
    serviceMode: "Home Visit",
    submittedDate: "Dec 01, 2026",
    approvalStatus: "pending",
  },
  {
    id: 6,
    title: "Mobile Phone Battery Replacement",
    category: "Smartphone",
    technicianName: "Nabil Hossain",
    technicianEmail: "nabil@gmail.com",
    basePrice: 35,
    serviceMode: "Shop Drop-off",
    submittedDate: "Nov 29, 2026",
    approvalStatus: "approved",
  },
];

const statusStyles: Record<ApprovalStatus, string> = {
  pending: "bg-amber-100 text-amber-700",
  approved: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700",
};

export default function ServiceApprovalPage() {
  const [services, setServices] = useState<Service[]>(initialServices);
  const [statusFilter, setStatusFilter] = useState("pending");

  const updateStatus = (
    serviceId: number,
    newStatus: ApprovalStatus
  ) => {
    setServices((currentServices) =>
      currentServices.map((service) =>
        service.id === serviceId
          ? { ...service, approvalStatus: newStatus }
          : service
      )
    );
  };

  const pendingCount = services.filter(
    (service) => service.approvalStatus === "pending"
  ).length;

  const approvedCount = services.filter(
    (service) => service.approvalStatus === "approved"
  ).length;

  const rejectedCount = services.filter(
    (service) => service.approvalStatus === "rejected"
  ).length;

  const filteredServices = services.filter(
    (service) =>
      statusFilter === "all" ||
      service.approvalStatus === statusFilter
  );

  return (
    <div className="space-y-7">
      {/* Page heading */}
      <div>
        <p className="text-sm font-medium text-[#98745B]">
          Admin Dashboard / Services
        </p>
        <h1 className="mt-2 text-2xl sm:text-3xl font-bold text-[#302820]">
          Service Approval
        </h1>
        <p className="mt-2 text-sm text-[#77716B]">
          Review services submitted by technicians and manage their approval status.
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[#EAE4DC] bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#77716B]">Pending Review</p>
            <span className="rounded-lg bg-amber-100 p-2 text-amber-700">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.8}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 8v4l2.5 2.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </span>
          </div>
          <h2 className="mt-3 text-3xl font-bold text-[#302820]">
            {pendingCount}
          </h2>
        </div>

        <div className="rounded-xl border border-[#EAE4DC] bg-white p-5">
          <p className="text-sm text-[#77716B]">Approved Services</p>
          <h2 className="mt-3 text-3xl font-bold text-[#302820]">
            {approvedCount}
          </h2>
        </div>

        <div className="rounded-xl border border-[#EAE4DC] bg-white p-5">
          <p className="text-sm text-[#77716B]">Rejected Services</p>
          <h2 className="mt-3 text-3xl font-bold text-[#302820]">
            {rejectedCount}
          </h2>
        </div>
      </div>

      {/* Services table */}
      <div className="overflow-hidden rounded-xl border border-[#EAE4DC] bg-white">
        <div className="flex flex-col gap-4 border-b border-[#EAE4DC] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[#302820]">
              Submitted Services
            </h2>
            <p className="mt-1 text-sm text-[#77716B]">
              Review and update technician service submissions.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <label
              htmlFor="approval-filter"
              className="whitespace-nowrap text-sm text-[#77716B]"
            >
              Filter by:
            </label>
            <select
              id="approval-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full rounded-lg border border-[#EAE4DC] bg-[#FFFCF7] px-3 py-2.5 text-sm capitalize text-[#302820] outline-none focus:border-[#98745B] sm:w-40"
            >
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="all">All Services</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left">
            <thead className="bg-[#FFF8EC] text-xs uppercase tracking-wide text-[#77716B]">
              <tr>
                <th className="px-5 py-4 font-semibold">Service</th>
                <th className="px-5 py-4 font-semibold">Technician</th>
                <th className="px-5 py-4 font-semibold">Price</th>
                <th className="px-5 py-4 font-semibold">Service Mode</th>
                <th className="px-5 py-4 font-semibold">Submitted</th>
                <th className="px-5 py-4 font-semibold">Status</th>
                <th className="px-5 py-4 font-semibold">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#F0EBE4]">
              {filteredServices.map((service) => (
                <tr key={service.id} className="hover:bg-[#FFFCF7]">
                  <td className="px-5 py-4">
                    <p className="whitespace-nowrap text-sm font-semibold text-[#302820]">
                      {service.title}
                    </p>
                    <p className="mt-1 text-xs text-[#77716B]">
                      {service.category}
                    </p>
                  </td>

                  <td className="px-5 py-4">
                    <p className="whitespace-nowrap text-sm font-medium text-[#302820]">
                      {service.technicianName}
                    </p>
                    <p className="mt-1 text-xs text-[#77716B]">
                      {service.technicianEmail}
                    </p>
                  </td>

                  <td className="px-5 py-4 whitespace-nowrap text-sm font-medium text-[#302820]">
                    ${service.basePrice}
                  </td>

                  <td className="px-5 py-4 whitespace-nowrap text-sm text-[#77716B]">
                    {service.serviceMode}
                  </td>

                  <td className="px-5 py-4 whitespace-nowrap text-sm text-[#77716B]">
                    {service.submittedDate}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyles[service.approvalStatus]}`}
                    >
                      {service.approvalStatus}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    {service.approvalStatus === "pending" ? (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() =>
                            updateStatus(service.id, "approved")
                          }
                          className="rounded-lg bg-[#E7F4E8] px-3 py-2 text-xs font-semibold text-green-700 transition hover:bg-[#D4EBD7]"
                        >
                          Approve
                        </button>

                        <button
                          onClick={() =>
                            updateStatus(service.id, "rejected")
                          }
                          className="rounded-lg bg-[#FCE8E6] px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-[#F7D5D2]"
                        >
                          Reject
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-[#99918A]">
                        No action needed
                      </span>
                    )}
                  </td>
                </tr>
              ))}

              {filteredServices.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-12 text-center text-sm text-[#77716B]"
                  >
                    No services found for this status.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-[#EAE4DC] px-5 py-4 text-sm text-[#77716B]">
          Showing {filteredServices.length} of {services.length} services
        </div>
      </div>
    </div>
  );
}
