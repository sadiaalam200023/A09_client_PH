
"use client";

import { useEffect, useState, FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "react-toastify";
import { authClient } from "@/lib/auth-client";
import {
  FaArrowLeft,
  FaCalendarAlt,
  FaMapMarkerAlt,
  FaPhone,
 
} from "react-icons/fa";

type Service = {
  _id: string;
  title: string;
  category: string;
  image: string;
  basePrice: number;
  estimatedDuration: string;
  serviceMode: string;
  serviceArea: string;
  technicianName: string;
  technicianEmail: string;
};

export default function BookingPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const serviceId = params.id;

  const { data: session, isPending } = authClient.useSession();

  const [service, setService] = useState<Service | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [customerPhone, setCustomerPhone] = useState("");
  const [address, setAddress] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [problemDescription, setProblemDescription] = useState("");

  const customerName = session?.user?.name || "";
  const customerEmail = session?.user?.email || "";
  const accountType = session?.user?.accountType;
  // Fetch service information
  useEffect(() => {
    const fetchService = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/services/${serviceId}`,
          { cache: "no-store" }
        );

        if (!response.ok) {
          throw new Error("Unable to load service information.");
        }

        const result = await response.json();
        setService(result);
      } catch (err) {
        console.error("Service loading error:", err);
        setError("Unable to load this service. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    if (serviceId) {
      fetchService();
    }
  }, [serviceId]);

  // Submit booking
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!service || !customerEmail || !customerName) {
      toast.error("Please sign in with a valid customer account.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/bookings`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            serviceId: service._id,
            customerName,
            customerEmail,
            customerPhone,
            address,
            preferredDate,
            problemDescription,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to submit booking."
        );
      }

      toast.success("Your booking request has been submitted!");

      router.push("/dashboard/user");
      router.refresh();
    } catch (err) {
      console.error("Booking submission error:", err);

      toast.error(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (isPending || loading) {
    return (
      <main className="min-h-screen bg-[#FFF8EC] flex items-center justify-center">
        <p className="text-[#806047] font-medium">
          Loading booking form...
        </p>
      </main>
    );
  }

  // Require sign-in
if (!customerEmail) {
  return (
    <main className="min-h-screen bg-[#FFF8EC] flex items-center justify-center px-5">
      <div className="bg-white border border-[#E9DDCC] rounded-2xl p-8 max-w-md text-center">
        <h2 className="text-2xl font-bold text-[#302820]">
          Sign in required
        </h2>

        <p className="text-[#77716B] mt-3">
          Please sign in before booking a service.
        </p>

        <Link
          href="/sign-in"
          className="inline-block mt-6 bg-[#FFC928] text-[#302820] font-bold px-6 py-3 rounded-lg"
        >
          Sign In
        </Link>
      </div>
    </main>
  );
}

// Only customers can book
if (accountType !== "customer") {
  return (
    <main className="min-h-screen bg-[#FFF8EC] flex items-center justify-center px-5">
      <div className="bg-white border border-[#E9DDCC] rounded-2xl p-8 max-w-md text-center">
        <h2 className="text-2xl font-bold text-[#302820]">
          Booking Not Available
        </h2>

        <p className="text-[#77716B] mt-3">
          Technician accounts cannot book repair services.
          Please use a customer account to make a booking.
        </p>

        <Link
          href="/services"
          className="inline-block mt-6 bg-[#FFC928] text-[#302820] font-bold px-6 py-3 rounded-lg"
        >
          Browse Services
        </Link>
      </div>
    </main>
  );
}

  if (error || !service) {
    return (
      <main className="min-h-screen bg-[#FFF8EC] flex items-center justify-center px-5">
        <div className="text-center">
          <p className="text-[#302820] font-semibold">
            {error || "Service not found."}
          </p>
          <Link
            href="/services"
            className="inline-block mt-5 text-[#806047] underline"
          >
            Back to Services
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FFF8EC] py-12 px-5">
      <div className="max-w-5xl mx-auto">

        <Link
          href={`/services/${serviceId}`}
          className="inline-flex items-center gap-2 text-[#806047] hover:text-[#302820] font-medium mb-8"
        >
          <FaArrowLeft />
          Back to Service
        </Link>

        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-[#98745B]">
            FixMate Booking
          </p>

          <h1 className="text-3xl md:text-4xl font-bold text-[#302820] mt-2">
            Book This Service
          </h1>

          <p className="text-[#77716B] mt-3">
            Fill in the details below to send your service request.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Booking form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-2 bg-white border border-[#E9DDCC] rounded-2xl p-6 md:p-8 space-y-7"
          >
            {/* Customer information */}
            <section>
              <h2 className="text-xl font-bold text-[#302820] mb-5">
                Customer Information
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-semibold text-[#302820] mb-2">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    readOnly
                    className="w-full rounded-lg border border-[#E9DDCC] bg-[#F8F5F0] px-4 py-3 text-[#77716B] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#302820] mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={customerEmail}
                    readOnly
                    className="w-full rounded-lg border border-[#E9DDCC] bg-[#F8F5F0] px-4 py-3 text-[#77716B] outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="flex items-center gap-2 text-sm font-semibold text-[#302820] mb-2">
                    <FaPhone className="text-[#98745B]" />
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="Enter your phone number"
                    className="w-full rounded-lg border border-[#E9DDCC] px-4 py-3 text-[#302820] outline-none focus:border-[#98745B]"
                  />
                </div>
              </div>
            </section>

            <div className="border-t border-[#E9DDCC]" />

            {/* Booking details */}
            <section>
              <h2 className="text-xl font-bold text-[#302820] mb-5">
                Booking Details
              </h2>

              <div className="space-y-5">
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold text-[#302820] mb-2">
                    <FaMapMarkerAlt className="text-[#98745B]" />
                    Service Address / Pickup Address
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Enter your complete address"
                    className="w-full rounded-lg border border-[#E9DDCC] px-4 py-3 text-[#302820] outline-none focus:border-[#98745B] resize-none"
                  />
                </div>

                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold text-[#302820] mb-2">
                    <FaCalendarAlt className="text-[#98745B]" />
                    Preferred Date
                  </label>
                  <input
                    type="date"
                    required
                    min={new Date().toISOString().split("T")[0]}
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="w-full rounded-lg border border-[#E9DDCC] px-4 py-3 text-[#302820] outline-none focus:border-[#98745B]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#302820] mb-2">
                    Problem Description
                  </label>
                  <textarea
                    required
                    rows={5}
                    value={problemDescription}
                    onChange={(e) => setProblemDescription(e.target.value)}
                    placeholder="Describe the problem with your device or appliance..."
                    className="w-full rounded-lg border border-[#E9DDCC] px-4 py-3 text-[#302820] outline-none focus:border-[#98745B] resize-none"
                  />
                </div>
              </div>
            </section>

            <div className="border-t border-[#E9DDCC]" />

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-[#FFC928] py-3.5 font-bold text-[#302820] hover:bg-[#f0b900] transition disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {submitting ? "Submitting Request..." : "Submit Booking Request"}
            </button>
          </form>

          {/* Service summary */}
          <aside>
            <div className="bg-white border border-[#E9DDCC] rounded-2xl p-5 lg:sticky lg:top-24">
              <h2 className="text-lg font-bold text-[#302820] mb-4">
                Service Summary
              </h2>

              <div className="h-44 rounded-xl overflow-hidden bg-[#E9DDCC]">
                <img
                  src={service.image}
                  alt={service.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <span className="inline-block mt-4 rounded-full bg-[#E9DDCC] px-3 py-1 text-xs font-semibold text-[#806047]">
                {service.category}
              </span>

              <h3 className="text-lg font-bold text-[#302820] mt-3">
                {service.title}
              </h3>

              <div className="mt-5 space-y-3 text-sm">
                <div className="flex justify-between gap-3">
                  <span className="text-[#77716B]">Technician</span>
                  <span className="font-semibold text-[#302820] text-right">
                    {service.technicianName}
                  </span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-[#77716B]">Duration</span>
                  <span className="font-semibold text-[#302820] text-right">
                    {service.estimatedDuration}
                  </span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-[#77716B]">Service Mode</span>
                  <span className="font-semibold text-[#302820] text-right">
                    {service.serviceMode}
                  </span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-[#77716B]">Service Area</span>
                  <span className="font-semibold text-[#302820] text-right">
                    {service.serviceArea}
                  </span>
                </div>
              </div>

              <div className="border-t border-[#E9DDCC] my-5" />

              <div className="flex justify-between items-center">
                <span className="text-sm text-[#77716B]">
                  Starting Price
                </span>
                <span className="text-2xl font-bold text-[#302820]">
                  ${service.basePrice}
                </span>
              </div>

              <p className="text-xs text-[#77716B] mt-3">
                The final amount may vary depending on the work required.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
