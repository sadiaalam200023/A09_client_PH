
"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import {
  FaCheck,
  FaClock,
  FaTimes,
} from "react-icons/fa";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

type ApprovalStatus = "pending" | "approved" | "rejected";

type Service = {
  _id: string;
  title: string;
  category: string;
  technicianName: string;
  technicianEmail: string;
  basePrice: number;
  serviceMode: string;
  createdAt: string;
  approvalStatus: ApprovalStatus;
};

type StatusFilter = ApprovalStatus | "all";

const statusStyles: Record<ApprovalStatus, string> = {
  pending: "bg-amber-100 text-amber-700",
  approved: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700",
};

export default function ServiceApprovalPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("pending");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Fetch all technician services from MongoDB.
  const fetchServices = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/admin/services`, {
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error("Failed to fetch submitted services.");
      }

      const data: Service[] = await response.json();
      setServices(data);
    } catch (error) {
      console.error("Error fetching services:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not load services."
      );
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    const loadServices = async () => {
      try {
        const response = await fetch(`${API_URL}/admin/services`, {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Failed to fetch submitted services.");
        }

        const data: Service[] = await response.json();

        if (!cancelled) {
          setServices(data);
        }
      } catch (error) {
        if (!cancelled) {
          console.error("Error fetching services:", error);
          toast.error("Could not load submitted services.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadServices();

    return () => {
      cancelled = true;
    };
  }, []);

  // Update approval status in MongoDB.
  const updateStatus = async (
    serviceId: string,
    newStatus: "approved" | "rejected"
  ) => {
    setUpdatingId(serviceId);

    try {
      const response = await fetch(
        `${API_URL}/admin/services/${serviceId}/approval`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            approvalStatus: newStatus,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to update service status."
        );
      }

      toast.success(
        newStatus === "approved"
          ? "Service approved successfully."
          : "Service rejected successfully."
      );

      await fetchServices();
    } catch (error) {
      console.error("Error updating approval:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not update service status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Summary counts are calculated from the fetched database records.
  const pendingCount = services.filter(
    (service) => service.approvalStatus === "pending"
  ).length;

  const approvedCount = services.filter(
    (service) => service.approvalStatus === "approved"
  ).length;

  const rejectedCount = services.filter(
    (service) => service.approvalStatus === "rejected"
  ).length;

  // Filter the services based on the selected status.
  const filteredServices = services.filter(
    (service) =>
      statusFilter === "all" ||
      service.approvalStatus === statusFilter
  );

  // Format MongoDB createdAt date for display.
  const formatDate = (date: string) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "—";
    }

    return parsedDate.toLocaleDateString("en-BD", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-[#806047]">Loading submitted services...</p>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      {/* Page heading */}
      <div>
        <p className="text-sm font-medium text-[#98745B]">
          Admin Dashboard / Services
        </p>

        <h1 className="mt-2 text-2xl font-bold text-[#302820] sm:text-3xl">
          Service Approval
        </h1>

        <p className="mt-2 text-sm text-[#77716B]">
          Review services submitted by technicians and manage their
          approval status.
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[#EAE4DC] bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#77716B]">Pending Review</p>

            <span className="rounded-lg bg-amber-100 p-2 text-amber-700">
              <FaClock className="h-5 w-5" />
            </span>
          </div>

          <h2 className="mt-3 text-3xl font-bold text-[#302820]">
            {pendingCount}
          </h2>
        </div>

        <div className="rounded-xl border border-[#EAE4DC] bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#77716B]">Approved Services</p>

            <span className="rounded-lg bg-green-100 p-2 text-green-700">
              <FaCheck className="h-5 w-5" />
            </span>
          </div>

          <h2 className="mt-3 text-3xl font-bold text-[#302820]">
            {approvedCount}
          </h2>
        </div>

        <div className="rounded-xl border border-[#EAE4DC] bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#77716B]">Rejected Services</p>

            <span className="rounded-lg bg-red-100 p-2 text-red-700">
              <FaTimes className="h-5 w-5" />
            </span>
          </div>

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
              onChange={(e) =>
                setStatusFilter(e.target.value as StatusFilter)
              }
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
          <table className="w-full min-w-262.5 text-left">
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
                <tr
                  key={service._id}
                  className="hover:bg-[#FFFCF7]"
                >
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

                  <td className="whitespace-nowrap px-5 py-4 text-sm font-medium text-[#302820]">
                    ৳{Number(service.basePrice).toLocaleString("en-BD")}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-sm text-[#77716B]">
                    {service.serviceMode}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-sm text-[#77716B]">
                    {formatDate(service.createdAt)}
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
                          type="button"
                          disabled={updatingId === service._id}
                          onClick={() =>
                            updateStatus(service._id, "approved")
                          }
                          className="rounded-lg bg-[#E7F4E8] px-3 py-2 text-xs font-semibold text-green-700 transition hover:bg-[#D4EBD7] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {updatingId === service._id
                            ? "Updating..."
                            : "Approve"}
                        </button>

                        <button
                          type="button"
                          disabled={updatingId === service._id}
                          onClick={() =>
                            updateStatus(service._id, "rejected")
                          }
                          className="rounded-lg bg-[#FCE8E6] px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-[#F7D5D2] disabled:cursor-not-allowed disabled:opacity-50"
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
