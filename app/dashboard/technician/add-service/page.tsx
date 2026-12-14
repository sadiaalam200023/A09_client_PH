
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { toast } from "react-toastify";
import {
  FaArrowLeft,
  FaImage,
  FaCheckCircle,
  FaExclamationCircle,
} from "react-icons/fa";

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
  const [imageError, setImageError] = useState(false);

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

    if (name === "image") {
      setImageError(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (submitting) return;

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

      toast.success(
        "Service submitted! It is waiting for admin approval."
      );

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
    return (
      <div className="p-8 text-center text-[#806047]">
        <span className="loading loading-spinner loading-md text-warning"></span>
        <p className="mt-2">Loading...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="p-8 text-center text-[#302820]">
        Please sign in first.
      </div>
    );
  }

  const inputClass =
    "input input-bordered w-full bg-white border-[#E9DDCC] rounded-lg text-[#302820] focus:outline-none focus:border-[#FFC928] focus:ring-1 focus:ring-[#FFC928]";

  const selectClass =
    "select select-bordered w-full bg-white border-[#E9DDCC] rounded-lg text-[#302820] focus:outline-none focus:border-[#FFC928] focus:ring-1 focus:ring-[#FFC928]";

  const labelClass =
    "block text-sm font-semibold text-[#302820] mb-2";

  return (
    <div className="min-h-screen bg-[#FFF8EC] p-4 sm:p-5 md:p-8">
      <div className="max-w-3xl mx-auto">

        {/* Back button */}
        <Link
          href="/dashboard/technician"
          className="inline-flex items-center gap-2 text-[#806047] hover:text-[#302820] mb-6 transition-colors"
        >
          <FaArrowLeft />
          Back to Dashboard
        </Link>

        <div className="bg-white border border-[#E9DDCC] rounded-xl p-5 sm:p-6 md:p-8">

          {/* Heading */}
          <h1 className="text-2xl md:text-3xl font-bold text-[#302820]">
            Add a New Service
          </h1>

          <p className="text-sm sm:text-base text-[#806047] mt-2 mb-7">
            Provide the details of the repair service you want to offer.
            Your service will be reviewed by an admin before publication.
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Service title */}
            <div>
              <label className={labelClass}>
                Service Title
              </label>

              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g. Smartphone Screen Replacement"
                maxLength={80}
                required
                className={inputClass}
              />

              <p className="text-xs text-[#806047] text-right mt-1">
                {formData.title.length}/80 characters
              </p>
            </div>

            {/* Category */}
            <div>
              <label className={labelClass}>
                Category
              </label>

              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
                className={selectClass}
              >
                <option value="">Select a category</option>

                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            {/* Description */}
            <div>
              <label className={labelClass}>
                Description
              </label>

              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe the repair service..."
                rows={4}
                maxLength={1000}
                required
                className="textarea textarea-bordered w-full bg-white border-[#E9DDCC] rounded-lg text-[#302820] focus:outline-none focus:border-[#FFC928] focus:ring-1 focus:ring-[#FFC928] resize-y"
              />

              <p className="text-xs text-[#806047] text-right mt-1">
                {formData.description.length}/1000 characters
              </p>
            </div>

            {/* Price and duration */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

              <div>
                <label className={labelClass}>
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
                  className={inputClass}
                />

                <p className="text-xs text-[#806047] mt-1">
                  Enter the price in BDT.
                </p>
              </div>

              <div>
                <label className={labelClass}>
                  Estimated Duration
                </label>

                <input
                  type="text"
                  name="estimatedDuration"
                  value={formData.estimatedDuration}
                  onChange={handleChange}
                  placeholder="e.g. 1-2 hours"
                  required
                  className={inputClass}
                />
              </div>
            </div>

            {/* Service mode */}
            <div>
              <label className={labelClass}>
                Service Mode
              </label>

              <select
                name="serviceMode"
                value={formData.serviceMode}
                onChange={handleChange}
                required
                className={selectClass}
              >
                <option value="">Select service mode</option>
                <option value="Home Visit">Home Visit</option>
                <option value="Shop Drop-off">Shop Drop-off</option>
              </select>

              {formData.serviceMode && (
                <div className="mt-3 p-3 bg-[#FFF8EC] border border-[#E9DDCC] rounded-lg flex gap-2 items-start">
                  <FaCheckCircle className="text-[#806047] mt-1 shrink-0" />

                  <p className="text-sm text-[#806047]">
                    {formData.serviceMode === "Home Visit"
                      ? "You will visit the customer's location to provide the repair service."
                      : "Customers will bring their devices or appliances to your shop for repair."}
                  </p>
                </div>
              )}
            </div>

            {/* Service area */}
            <div>
              <label className={labelClass}>
                Service Area
              </label>

              <input
                type="text"
                name="serviceArea"
                value={formData.serviceArea}
                onChange={handleChange}
                placeholder="e.g. Dhanmondi, Dhaka"
                required
                className={inputClass}
              />

              <p className="text-xs text-[#806047] mt-1">
                Mention the area where you provide your service.
              </p>
            </div>

            {/* Image URL */}
            <div>
              <label className={labelClass}>
                Service Image URL
              </label>

              <input
                type="url"
                name="image"
                value={formData.image}
                onChange={handleChange}
                placeholder="Paste your ImgBB direct image link"
                required
                className={inputClass}
              />

              <p className="text-xs text-[#806047] mt-2">
                Copy the Direct link from your ImgBB account and paste it here.
              </p>

              {/* Interactive image preview */}
              <div className="mt-4">

                <p className="text-sm font-medium text-[#806047] mb-2">
                  Image Preview
                </p>

                <div className="border border-[#E9DDCC] rounded-lg overflow-hidden bg-[#FFF8EC] min-h-40 flex items-center justify-center">

                  {formData.image && !imageError ? (
                    <img
                      src={formData.image}
                      alt="Service preview"
                      className="w-full max-h-56 object-cover"
                      onError={() => setImageError(true)}
                    />
                  ) : (
                    <div className="text-center p-6">
                      {imageError ? (
                        <>
                          <FaExclamationCircle className="text-2xl text-red-400 mx-auto mb-2" />
                          <p className="text-sm text-[#806047]">
                            Unable to load image. Please check your URL.
                          </p>
                        </>
                      ) : (
                        <>
                          <FaImage className="text-3xl text-[#C5B49E] mx-auto mb-2" />
                          <p className="text-sm text-[#806047]">
                            Your service image will appear here.
                          </p>
                        </>
                      )}
                    </div>
                  )}

                </div>
              </div>
            </div>

            {/* Technician information */}
            <div className="bg-[#FFF8EC] border border-[#E9DDCC] rounded-lg p-4">

              <p className="text-sm font-semibold text-[#302820]">
                Technician Information
              </p>

              <p className="text-sm text-[#806047] mt-2 `wrap-break-words`">
                Name: {user.name}
              </p>

              <p className="text-sm text-[#806047] mt-1 break-all">
                Email: {user.email}
              </p>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting}
              className="btn w-full min-h-12 h-auto bg-[#FFC928] text-[#302820] border-none rounded-lg font-bold text-base hover:bg-[#f0b900] transition disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <>
                  <span className="loading loading-spinner loading-sm"></span>
                  Submitting...
                </>
              ) : (
                "Submit Service"
              )}
            </button>

          </form>
        </div>
      </div>
    </div>
  );
}
