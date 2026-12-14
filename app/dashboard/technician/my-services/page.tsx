




"use client";

import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { toast } from "react-toastify";
import {
  FaEdit,
  FaTrash,
  FaPlus,
  FaTimes,
  FaWrench,
  FaImage,
} from "react-icons/fa";
import Link from "next/link";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const categories = [
  "Smartphone",
  "Laptop & PC",
  "AC",
  "Refrigerator",
  "TV",
  "Washing Machine",
  "Electrical",
];

type Service = {
  _id: string;
  title: string;
  category: string;
  description: string;
  image: string;
  basePrice: number;
  estimatedDuration: string;
  serviceMode: "Home Visit" | "Shop Drop-off";
  serviceArea: string;
  technicianName: string;
  technicianEmail: string;
  approvalStatus: "pending" | "approved" | "rejected";
  isAvailable: boolean;
  createdAt: string;
};

type ServiceForm = {
  title: string;
  category: string;
  description: string;
  image: string;
  basePrice: string;
  estimatedDuration: string;
  serviceMode: "Home Visit" | "Shop Drop-off";
  serviceArea: string;
};

const emptyForm: ServiceForm = {
  title: "",
  category: "",
  description: "",
  image: "",
  basePrice: "",
  estimatedDuration: "",
  serviceMode: "Home Visit",
  serviceArea: "",
};

function getStatusStyle(status: Service["approvalStatus"]) {
  switch (status) {
    case "approved":
      return "bg-green-100 text-green-700";
    case "rejected":
      return "bg-red-100 text-red-700";
    default:
      return "bg-yellow-100 text-yellow-800";
  }
}

export default function MyServicesPage() {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [deletingService, setDeletingService] = useState<Service | null>(null);
  const [form, setForm] = useState<ServiceForm>(emptyForm);

  // Fetch services belonging to the logged-in technician.
  const fetchServices = async (email: string) => {
    const response = await fetch(
      `${API_URL}/technician/my-services?email=${encodeURIComponent(email)}`,
      { cache: "no-store" }
    );

    if (!response.ok) {
      throw new Error("Failed to fetch your services.");
    }

    const data: Service[] = await response.json();
    setServices(data);
  };

  useEffect(() => {
    const email = user?.email;

    if (isPending || !email) return;

    let cancelled = false;

    const loadServices = async () => {
      try {
        const response = await fetch(
          `${API_URL}/technician/my-services?email=${encodeURIComponent(email)}`,
          { cache: "no-store" }
        );

        if (!response.ok) {
          throw new Error("Failed to fetch your services.");
        }

        const data: Service[] = await response.json();

        if (!cancelled) {
          setServices(data);
        }
      } catch (error) {
        if (!cancelled) {
          console.error(error);
          toast.error("Could not load your services.");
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
  }, [isPending, user?.email]);

  // Open the edit modal and fill it with the selected service's data.
  const openEditModal = (service: Service) => {
    setEditingService(service);

    setForm({
      title: service.title,
      category: service.category,
      description: service.description,
      image: service.image,
      basePrice: String(service.basePrice),
      estimatedDuration: service.estimatedDuration,
      serviceMode: service.serviceMode,
      serviceArea: service.serviceArea,
    });
  };

  const closeEditModal = () => {
    setEditingService(null);
    setForm(emptyForm);
  };

  const handleFormChange = (
    field: keyof ServiceForm,
    value: string
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  // Save edited service. Backend resets approvalStatus to pending.
  const handleUpdateService = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!editingService || !user?.email) return;

    const price = Number(form.basePrice);

    if (!Number.isFinite(price) || price <= 0) {
      toast.error("Enter a valid price greater than zero.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(
        `${API_URL}/technician/my-services/${editingService._id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...form,
            basePrice: price,
            technicianEmail: user.email,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to update service.");
      }

      toast.success(
        "Service updated. It is now pending admin approval."
      );

      closeEditModal();
      await fetchServices(user.email);
    } catch (error) {
      console.error(error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to update service."
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete service after confirmation.
  const handleDeleteService = async () => {
    if (!deletingService || !user?.email) return;

    setSaving(true);

    try {
      const response = await fetch(
        `${API_URL}/technician/my-services/${deletingService._id}?email=${encodeURIComponent(user.email)}`,
        {
          method: "DELETE",
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to delete service.");
      }

      toast.success("Service deleted successfully.");
      setDeletingService(null);
      await fetchServices(user.email);
    } catch (error) {
      console.error(error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to delete service."
      );
    } finally {
      setSaving(false);
    }
  };

  // Toggle availability without changing approval status.
  const handleAvailabilityToggle = async (service: Service) => {
    if (!user?.email) return;

    const newAvailability = !service.isAvailable;

    try {
      const response = await fetch(
        `${API_URL}/technician/my-services/${service._id}/availability`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            technicianEmail: user.email,
            isAvailable: newAvailability,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to update availability."
        );
      }

      setServices((previous) =>
        previous.map((item) =>
          item._id === service._id
            ? { ...item, isAvailable: newAvailability }
            : item
        )
      );

      toast.success(
        newAvailability
          ? "Service is now available."
          : "Service is now unavailable."
      );
    } catch (error) {
      console.error(error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to update availability."
      );
    }
  };

  if (isPending) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-[#806047]">Loading your account...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-[#806047]">
          Please sign in to manage your services.
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-[#806047]">Loading your services...</p>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-1 text-sm font-medium text-[#98745B]">
            Technician Dashboard
          </p>
          <h1 className="text-2xl font-bold text-[#302820] sm:text-3xl">
            My Services
          </h1>
          <p className="mt-2 text-sm text-[#806047]">
            Manage, edit, and control the availability of your services.
          </p>
        </div>

        <Link
          href="/dashboard/technician/add-service"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#FFC928] px-5 py-3 font-semibold text-[#302820] transition hover:bg-[#f0b900]"
        >
          <FaPlus />
          Add New Service
        </Link>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[#E9DDCC] bg-white p-5">
          <p className="text-sm text-[#806047]">Total Services</p>
          <p className="mt-2 text-2xl font-bold text-[#302820]">
            {services.length}
          </p>
        </div>

        <div className="rounded-xl border border-[#E9DDCC] bg-white p-5">
          <p className="text-sm text-[#806047]">Approved Services</p>
          <p className="mt-2 text-2xl font-bold text-green-700">
            {services.filter(
              (service) => service.approvalStatus === "approved"
            ).length}
          </p>
        </div>

        <div className="rounded-xl border border-[#E9DDCC] bg-white p-5">
          <p className="text-sm text-[#806047]">Pending Approval</p>
          <p className="mt-2 text-2xl font-bold text-yellow-700">
            {services.filter(
              (service) => service.approvalStatus === "pending"
            ).length}
          </p>
        </div>
      </div>

      {/* Services table */}
      <div className="overflow-hidden rounded-xl border border-[#E9DDCC] bg-white">
        <div className="border-b border-[#E9DDCC] px-5 py-4">
          <h2 className="font-bold text-[#302820]">
            Your Service Listings
          </h2>
          <p className="mt-1 text-sm text-[#806047]">
            {services.length} service{services.length === 1 ? "" : "s"} listed
          </p>
        </div>

        {services.length === 0 ? (
          <div className="flex flex-col items-center px-5 py-14 text-center">
            <FaWrench className="mb-4 text-4xl text-[#C6AD92]" />
            <h3 className="text-lg font-bold text-[#302820]">
              No services yet
            </h3>
            <p className="mt-2 max-w-sm text-sm text-[#806047]">
              You have not added any services. Create your first service
              listing to get started.
            </p>
            <Link
              href="/dashboard/technician/add-service"
              className="mt-5 rounded-lg bg-[#FFC928] px-5 py-3 font-semibold text-[#302820] hover:bg-[#f0b900]"
            >
              Add Your First Service
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <thead className="bg-[#FFF8EC] text-sm text-[#806047]">
                <tr>
                  <th className="px-5 py-4 font-semibold">Service</th>
                  <th className="px-5 py-4 font-semibold">Category</th>
                  <th className="px-5 py-4 font-semibold">Price</th>
                  <th className="px-5 py-4 font-semibold">Approval</th>
                  <th className="px-5 py-4 font-semibold">Availability</th>
                  <th className="px-5 py-4 text-center font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#F0E6D9]">
                {services.map((service) => (
                  <tr key={service._id} className="hover:bg-[#FFFCF7]">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {service.image ? (
                          <img
                            src={service.image}
                            alt={service.title}
                            className="h-14 w-14 rounded-lg border border-[#E9DDCC] object-cover"
                          />
                        ) : (
                          <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-[#FFF8EC] text-[#98745B]">
                            <FaImage />
                          </div>
                        )}

                        <div className="max-w-55">
                          <p className="font-semibold text-[#302820]">
                            {service.title}
                          </p>
                          <p className="mt-1 text-xs text-[#98745B]">
                            {service.serviceMode}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-sm text-[#594638]">
                      {service.category}
                    </td>

                    <td className="px-5 py-4 text-sm font-semibold text-[#302820]">
                      ৳{Number(service.basePrice).toLocaleString("en-BD")}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(service.approvalStatus)}`}
                      >
                        {service.approvalStatus}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <button
                        type="button"
                        onClick={() => handleAvailabilityToggle(service)}
                        aria-label={`Turn ${service.title} ${
                          service.isAvailable ? "off" : "on"
                        }`}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${
                          service.isAvailable
                            ? "bg-green-500"
                            : "bg-gray-300"
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                            service.isAvailable
                              ? "translate-x-6"
                              : "translate-x-1"
                          }`}
                        />
                      </button>
                      <p
                        className={`mt-1 text-xs ${
                          service.isAvailable
                            ? "text-green-700"
                            : "text-gray-500"
                        }`}
                      >
                        {service.isAvailable ? "Available" : "Unavailable"}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(service)}
                          className="inline-flex items-center gap-2 rounded-lg border border-[#E9DDCC] px-3 py-2 text-sm font-medium text-[#806047] transition hover:bg-[#FFF8EC]"
                        >
                          <FaEdit />
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => setDeletingService(service)}
                          className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50"
                        >
                          <FaTrash />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit service modal */}
      {editingService && (
        <div className="fixed inset-0 z-100 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-8 w-full max-w-2xl rounded-2xl bg-white">
            <div className="flex items-center justify-between border-b border-[#E9DDCC] px-6 py-4">
              <div>
                <h2 className="text-xl font-bold text-[#302820]">
                  Edit Service
                </h2>
                <p className="mt-1 text-sm text-[#806047]">
                  Editing this service will require admin approval again.
                </p>
              </div>

              <button
                type="button"
                onClick={closeEditModal}
                className="rounded-full p-2 text-[#806047] hover:bg-[#FFF8EC]"
                aria-label="Close edit modal"
              >
                <FaTimes />
              </button>
            </div>

            <form
              onSubmit={handleUpdateService}
              className="max-h-[75vh] space-y-4 overflow-y-auto px-6 py-5"
            >
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#302820]">
                  Service Title
                </label>
                <input
                  required
                  value={form.title}
                  onChange={(e) =>
                    handleFormChange("title", e.target.value)
                  }
                  className="w-full rounded-lg border border-[#E9DDCC] px-4 py-3 outline-none focus:border-[#FFC928]"
                  placeholder="Enter service title"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#302820]">
                    Category
                  </label>
                  <select
                    required
                    value={form.category}
                    onChange={(e) =>
                      handleFormChange("category", e.target.value)
                    }
                    className="w-full rounded-lg border border-[#E9DDCC] bg-white px-4 py-3 outline-none focus:border-[#FFC928]"
                  >
                    <option value="">Select category</option>
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#302820]">
                    Base Price (৳)
                  </label>
                  <input
                    required
                    type="number"
                    min="1"
                    step="0.01"
                    value={form.basePrice}
                    onChange={(e) =>
                      handleFormChange("basePrice", e.target.value)
                    }
                    className="w-full rounded-lg border border-[#E9DDCC] px-4 py-3 outline-none focus:border-[#FFC928]"
                    placeholder="Enter price"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#302820]">
                  Description
                </label>
                <textarea
                  required
                  rows={4}
                  value={form.description}
                  onChange={(e) =>
                    handleFormChange("description", e.target.value)
                  }
                  className="w-full resize-y rounded-lg border border-[#E9DDCC] px-4 py-3 outline-none focus:border-[#FFC928]"
                  placeholder="Describe the service..."
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#302820]">
                  Image URL (ImgBB)
                </label>
                <input
                  required
                  type="url"
                  value={form.image}
                  onChange={(e) =>
                    handleFormChange("image", e.target.value)
                  }
                  className="w-full rounded-lg border border-[#E9DDCC] px-4 py-3 outline-none focus:border-[#FFC928]"
                  placeholder="https://i.ibb.co/..."
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#302820]">
                    Estimated Duration
                  </label>
                  <input
                    required
                    value={form.estimatedDuration}
                    onChange={(e) =>
                      handleFormChange(
                        "estimatedDuration",
                        e.target.value
                      )
                    }
                    className="w-full rounded-lg border border-[#E9DDCC] px-4 py-3 outline-none focus:border-[#FFC928]"
                    placeholder="e.g. 1-2 hours"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#302820]">
                    Service Mode
                  </label>
                  <select
                    required
                    value={form.serviceMode}
                    onChange={(e) =>
                      handleFormChange("serviceMode", e.target.value)
                    }
                    className="w-full rounded-lg border border-[#E9DDCC] bg-white px-4 py-3 outline-none focus:border-[#FFC928]"
                  >
                    <option value="Home Visit">Home Visit</option>
                    <option value="Shop Drop-off">Shop Drop-off</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#302820]">
                  Service Area
                </label>
                <input
                  required
                  value={form.serviceArea}
                  onChange={(e) =>
                    handleFormChange("serviceArea", e.target.value)
                  }
                  className="w-full rounded-lg border border-[#E9DDCC] px-4 py-3 outline-none focus:border-[#FFC928]"
                  placeholder="e.g. Dhanmondi, Dhaka"
                />
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-[#E9DDCC] pt-4 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeEditModal}
                  disabled={saving}
                  className="rounded-lg border border-[#E9DDCC] px-5 py-3 font-semibold text-[#806047] hover:bg-[#FFF8EC] disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#FFC928] px-5 py-3 font-semibold text-[#302820] hover:bg-[#f0b900] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete confirmation modal */}
      {deletingService && (
        <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-xl text-red-600">
              <FaTrash />
            </div>

            <h2 className="text-xl font-bold text-[#302820]">
              Delete Service?
            </h2>

            <p className="mt-2 text-sm leading-6 text-[#806047]">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-[#302820]">
                {deletingService.title}
              </span>
              ? This action cannot be undone.
            </p>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setDeletingService(null)}
                disabled={saving}
                className="rounded-lg border border-[#E9DDCC] px-5 py-3 font-semibold text-[#806047] hover:bg-[#FFF8EC] disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDeleteService}
                disabled={saving}
                className="rounded-lg bg-red-600 px-5 py-3 font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
