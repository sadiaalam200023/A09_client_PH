
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  FaArrowLeft,
  FaClock,
  FaMapMarkerAlt,
  FaUser,
  FaEnvelope,
  FaTag,
  FaWrench,
} from "react-icons/fa";

type Service = {
  _id: string;
  title: string;
  category: string;
  description: string;
  image: string;
  basePrice: number;
  estimatedDuration: string;
  serviceMode: string;
  serviceArea: string;
  technicianName: string;
  technicianEmail: string;
};

type Props = {
  params: Promise<{ id: string }>;
};

export default async function ServiceDetailsPage({ params }: Props) {
  const { id } = await params;

  let service: Service | null = null;
  let fetchFailed = false;

  try {
    const apiUrl =
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

    const response = await fetch(`${apiUrl}/services/${id}`, {
      cache: "no-store",
    });

    if (response.status === 404) {
      service = null;
    } else if (!response.ok) {
      fetchFailed = true;
    } else {
      service = await response.json();
    }
  } catch (error) {
    console.error("Error loading service:", error);
    fetchFailed = true;
  }

  if (fetchFailed) {
    return (
      <main className="min-h-screen bg-[#FFF8EC] flex items-center justify-center px-5">
        <div className="text-center max-w-md">
          <h2 className="text-2xl font-bold text-[#302820]">
            Something went wrong
          </h2>
          <p className="text-[#77716B] mt-3">
            We couldnot load this service. Please try again later.
          </p>
          <Link
            href="/services"
            className="inline-block mt-6 bg-[#FFC928] text-[#302820] px-6 py-3 rounded-lg font-semibold hover:bg-[#f0b900] transition"
          >
            Back to Services
          </Link>
        </div>
      </main>
    );
  }

  if (!service) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-[#FFF8EC] py-12 px-5">
      <div className="max-w-6xl mx-auto">

        {/* Back link */}
        <Link
          href="/services"
          className="inline-flex items-center gap-2 text-[#806047] hover:text-[#302820] font-medium mb-8"
        >
          <FaArrowLeft />
          Back to Services
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Main service information */}
          <div className="lg:col-span-2">

            {/* Service image */}
            <div className="w-full h-70 md:h-105 rounded-2xl overflow-hidden bg-[#E9DDCC]">
              <img
                src={service.image}
                alt={service.title}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Title and category */}
            <div className="mt-7">
              <span className="inline-block bg-[#E9DDCC] text-[#806047] px-4 py-2 rounded-full text-sm font-semibold">
                {service.category}
              </span>

              <h1 className="text-3xl md:text-4xl font-bold text-[#302820] mt-4">
                {service.title}
              </h1>

              <p className="text-[#77716B] leading-7 mt-5">
                {service.description}
              </p>
            </div>

            {/* Service information */}
            <div className="mt-10">
              <h2 className="text-2xl font-bold text-[#302820] mb-5">
                Service Information
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                <div className="bg-white border border-[#E9DDCC] rounded-xl p-5">
                  <FaTag className="text-[#98745B] text-xl mb-3" />
                  <p className="text-sm text-[#77716B]">Category</p>
                  <p className="font-semibold text-[#302820] mt-1">
                    {service.category}
                  </p>
                </div>

                <div className="bg-white border border-[#E9DDCC] rounded-xl p-5">
                  <FaClock className="text-[#98745B] text-xl mb-3" />
                  <p className="text-sm text-[#77716B]">
                    Estimated Duration
                  </p>
                  <p className="font-semibold text-[#302820] mt-1">
                    {service.estimatedDuration}
                  </p>
                </div>

                <div className="bg-white border border-[#E9DDCC] rounded-xl p-5">
                  <FaWrench className="text-[#98745B] text-xl mb-3" />
                  <p className="text-sm text-[#77716B]">Service Mode</p>
                  <p className="font-semibold text-[#302820] mt-1">
                    {service.serviceMode}
                  </p>
                </div>

                <div className="bg-white border border-[#E9DDCC] rounded-xl p-5">
                  <FaMapMarkerAlt className="text-[#98745B] text-xl mb-3" />
                  <p className="text-sm text-[#77716B]">Service Area</p>
                  <p className="font-semibold text-[#302820] mt-1">
                    {service.serviceArea}
                  </p>
                </div>

              </div>
            </div>

            {/* Technician information */}
            <div className="mt-10">
              <h2 className="text-2xl font-bold text-[#302820] mb-5">
                Technician Information
              </h2>

              <div className="bg-white border border-[#E9DDCC] rounded-xl p-6 space-y-5">

                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-[#E9DDCC] flex items-center justify-center">
                    <FaUser className="text-[#806047] text-lg" />
                  </div>

                  <div>
                    <p className="text-sm text-[#77716B]">
                      Technician Name
                    </p>
                    <p className="font-semibold text-[#302820]">
                      {service.technicianName}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-[#E9DDCC] flex items-center justify-center">
                    <FaEnvelope className="text-[#806047] text-lg" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-sm text-[#77716B]">
                      Email Address
                    </p>
                    <p className="font-semibold text-[#302820] break-all">
                      {service.technicianEmail}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-[#E9DDCC] flex items-center justify-center">
                    <FaMapMarkerAlt className="text-[#806047] text-lg" />
                  </div>

                  <div>
                    <p className="text-sm text-[#77716B]">
                      Service Area
                    </p>
                    <p className="font-semibold text-[#302820]">
                      {service.serviceArea}
                    </p>
                  </div>
                </div>

              </div>
            </div>
          </div>

          {/* Price summary */}
          <aside>
            <div className="bg-white border border-[#E9DDCC] rounded-2xl p-6 lg:sticky lg:top-24">
              <p className="text-sm text-[#77716B]">
                Starting Price
              </p>

              <h2 className="text-3xl font-bold text-[#302820] mt-2">
                ${service.basePrice}
              </h2>

              <p className="text-sm text-[#77716B] mt-1">
                Final price may vary depending on the work required.
              </p>

              <div className="border-t border-[#E9DDCC] my-6" />

              <div className="space-y-4 text-sm">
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
                  <span className="text-[#77716B]">Area</span>
                  <span className="font-semibold text-[#302820] text-right">
                    {service.serviceArea}
                  </span>
                </div>
              </div>

             <Link
  href={`/services/${service._id}/book`}
  className="block text-center w-full bg-[#FFC928] text-[#302820] font-bold py-3 rounded-lg mt-7 hover:bg-[#f0b900] transition"
>
  Book this service
</Link>
            </div>
          </aside>

        </div>
      </div>
    </main>
  );
}
