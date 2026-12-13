
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { toast } from "react-toastify";
import { FaArrowLeft } from "react-icons/fa";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const categories = [
  "Smartphone",
  "Laptop & PC",
  "AC",
  "Refrigerator",
  "TV",
  "Washing Machine",
  "Electrical",
];

export default function AddServicePage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  const [formData, setFormData] = useState({
    title: "",
    category: "",
    description: "",
    basePrice: "",
    estimatedDuration: "",
    serviceMode: "",
    serviceArea: "",
    image: "",
  });

  const [submitting, setSubmitting] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!user?.email) {
      toast.error("Please sign in first.");
      return;
    }

    if (Number(formData.basePrice) <= 0) {
      toast.error("Base price must be greater than zero.");
      return;
    }

    try {
      setSubmitting(true);

      const serviceData = {
        ...formData,
        basePrice: Number(formData.basePrice),
        technicianName: user.name,
        technicianEmail: user.email,
      };

      const response = await fetch(`${API_URL}/technician/services`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(serviceData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to add service.");
      }

      toast.success("Service submitted! It is waiting for admin approval.");

      router.push("/dashboard/technician");
      router.refresh();
    } catch (error) {
      console.error("Add service error:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (isPending) {
    return <div className="p-8 text-center">Loading...</div>;
  }

  if (!user) {
    return <div className="p-8 text-center">Please sign in first.</div>;
  }

  return (
    <div className="min-h-screen bg-[#FFF8EC] p-5 md:p-8">
      <div className="max-w-3xl mx-auto">
        <Link
          href="/dashboard/technician"
          className="inline-flex items-center gap-2 text-[#806047] hover:text-[#302820] mb-6"
        >
          <FaArrowLeft />
          Back to Dashboard
        </Link>

        <div className="bg-white border border-[#E9DDCC] rounded-xl p-6 md:p-8">
          <h1 className="text-2xl md:text-3xl font-bold text-[#302820]">
            Add a New Service
          </h1>

          <p className="text-[#806047] mt-2 mb-7">
            Provide the details of the repair service you want to offer.
            Your service will be reviewed by an admin before publication.
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-[#302820] mb-2">
                Service Title
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g. Smartphone Screen Replacement"
                required
                className="w-full border border-[#E9DDCC] rounded-lg px-4 py-3 outline-none focus:border-[#FFC928]"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#302820] mb-2">
                Category
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
                className="w-full border border-[#E9DDCC] rounded-lg px-4 py-3 bg-white outline-none focus:border-[#FFC928]"
              >
                <option value="">Select a category</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#302820] mb-2">
                Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe the repair service..."
                rows={4}
                required
                className="w-full border border-[#E9DDCC] rounded-lg px-4 py-3 outline-none focus:border-[#FFC928]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-semibold text-[#302820] mb-2">
                  Base Price
                </label>
                <input
                  type="number"
                  name="basePrice"
                  value={formData.basePrice}
                  onChange={handleChange}
                  placeholder="Enter price"
                  min="0.01"
                  step="0.01"
                  required
                  className="w-full border border-[#E9DDCC] rounded-lg px-4 py-3 outline-none focus:border-[#FFC928]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#302820] mb-2">
                  Estimated Duration
                </label>
                <input
                  type="text"
                  name="estimatedDuration"
                  value={formData.estimatedDuration}
                  onChange={handleChange}
                  placeholder="e.g. 1-2 hours"
                  required
                  className="w-full border border-[#E9DDCC] rounded-lg px-4 py-3 outline-none focus:border-[#FFC928]"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#302820] mb-2">
                Service Mode
              </label>
              <select
                name="serviceMode"
                value={formData.serviceMode}
                onChange={handleChange}
                required
                className="w-full border border-[#E9DDCC] rounded-lg px-4 py-3 bg-white outline-none focus:border-[#FFC928]"
              >
                <option value="">Select service mode</option>
                <option value="Home Visit">Home Visit</option>
                <option value="Shop Drop-off">Shop Drop-off</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#302820] mb-2">
                Service Area
              </label>
              <input
                type="text"
                name="serviceArea"
                value={formData.serviceArea}
                onChange={handleChange}
                placeholder="e.g. Dhanmondi, Dhaka"
                required
                className="w-full border border-[#E9DDCC] rounded-lg px-4 py-3 outline-none focus:border-[#FFC928]"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#302820] mb-2">
                Service Image URL
              </label>
              <input
                type="url"
                name="image"
                value={formData.image}
                onChange={handleChange}
                placeholder="Paste your ImgBB direct image link"
                required
                className="w-full border border-[#E9DDCC] rounded-lg px-4 py-3 outline-none focus:border-[#FFC928]"
              />
              <p className="text-xs text-[#806047] mt-2">
                Copy the Direct link from your ImgBB account and paste it here.
              </p>

              {formData.image && (
                <div className="mt-4">
                  <p className="text-sm font-medium text-[#806047] mb-2">
                    Image Preview
                  </p>
                  <img
                    src={formData.image}
                    alt="Service preview"
                    className="w-full max-h-56 object-cover rounded-lg border border-[#E9DDCC]"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                </div>
              )}
            </div>

            <div className="bg-[#FFF8EC] border border-[#E9DDCC] rounded-lg p-4">
              <p className="text-sm font-semibold text-[#302820]">
                Technician Information
              </p>
              <p className="text-sm text-[#806047] mt-2">
                Name: {user.name}
              </p>
              <p className="text-sm text-[#806047] mt-1">
                Email: {user.email}
              </p>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#FFC928] text-[#302820] font-bold py-3 rounded-lg hover:bg-[#f0b900] transition disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {submitting ? "Submitting..." : "Submit Service"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
