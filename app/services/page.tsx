
"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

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
  approvalStatus: string;
  isAvailable: boolean;
  createdAt: string;
};

const categories = [
  "All",
  "Smartphone",
  "Laptop & PC",
  "AC",
  "Refrigerator",
  "TV",
  "Washing Machine",
  "Electrical",
];

// Suspense boundary for useSearchParams
export default function ServicesPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#FAF9F6]">
          <span className="loading loading-spinner loading-lg text-[#98745B]"></span>
        </div>
      }
    >
      <ServicesContent />
    </Suspense>
  );
}

function ServicesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [services, setServices] = useState<Service[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Read the selected category from the URL
  const categoryParam = searchParams.get("category") || "All";

  const selectedCategory = categories.includes(categoryParam)
    ? categoryParam
    : "All";

  // Fetch services from backend
  useEffect(() => {
    const fetchServices = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}/services`
        );

        if (!response.ok) {
          throw new Error("Failed to fetch services");
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
          throw new Error("Invalid services data received");
        }

        setServices(data);
      } catch (err) {
        console.error("Error fetching services:", err);
        setError("Unable to load services. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchServices();
  }, []);

  // Search and category filtering
  const filteredServices = useMemo(() => {
    const searchTerm = search.trim().toLowerCase();

    return services.filter((service) => {
      const matchesCategory =
        selectedCategory === "All" ||
        service.category === selectedCategory;

      const matchesSearch =
        (service.title || "").toLowerCase().includes(searchTerm) ||
        (service.category || "").toLowerCase().includes(searchTerm) ||
        (service.description || "").toLowerCase().includes(searchTerm) ||
        (service.serviceArea || "").toLowerCase().includes(searchTerm) ||
        (service.technicianName || "").toLowerCase().includes(searchTerm);

      return matchesCategory && matchesSearch;
    });
  }, [services, selectedCategory, search]);

  // Change category without losing other URL parameters
  const handleCategoryChange = (category: string) => {
    const params = new URLSearchParams(searchParams.toString());

    if (category === "All") {
      params.delete("category");
    } else {
      params.set("category", category);
    }

    const queryString = params.toString();

    router.push(
      queryString ? `/services?${queryString}` : "/services",
      { scroll: false }
    );
  };

  // Clear search and category filters
  const clearFilters = () => {
    setSearch("");
    router.push("/services", { scroll: false });
  };

  return (
    <main className="min-h-screen bg-[#FAF9F6]">
      {/* Page Header */}
      <section className="bg-[#F3EFE9] px-5 py-16 text-center">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[3px] text-[#98745B]">
          FixMate Services
        </p>

        <h1 className="text-3xl font-bold text-[#302820] md:text-5xl">
          Find the Right Service for You
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-[#77716B]">
          From smartphones to home appliances, find trusted technicians
          to take care of your repair and maintenance needs.
        </p>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-12">
        {/* Search Bar */}
        <div className="mx-auto mb-8 max-w-2xl">
          <div className="flex items-center rounded-lg border border-[#EAE4DC] bg-white px-4 py-3 focus-within:border-[#98745B]">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="21"
              height="21"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-[#98745B]"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.35-4.35" />
            </svg>

            <input
              type="search"
              placeholder="Search services, categories or locations..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="ml-3 w-full bg-transparent text-sm text-[#302820] outline-none placeholder:text-[#A49B91]"
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="ml-2 text-sm text-[#98745B] hover:text-[#302820]"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Category Filters */}
        <div className="mb-10 flex flex-wrap justify-center gap-3">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => handleCategoryChange(category)}
              className={`rounded-full border px-5 py-2.5 text-sm transition-colors ${
                selectedCategory === category
                  ? "border-[#806047] bg-[#806047] text-white"
                  : "border-[#EAE4DC] bg-white text-[#77716B] hover:border-[#98745B] hover:text-[#806047]"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Results Count */}
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-[#302820]">
            {selectedCategory === "All" ? "All Services" : selectedCategory}
          </h2>

          <p className="text-sm text-[#77716B]">
            {filteredServices.length} services found
          </p>
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex justify-center py-20">
            <span className="loading loading-spinner loading-lg text-[#98745B]"></span>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="py-16 text-center">
            <p className="text-red-500">{error}</p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 rounded-lg bg-[#806047] px-5 py-2 text-white"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Service Cards */}
        {!loading && !error && filteredServices.length > 0 && (
          <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {filteredServices.map((service) => (
              <div
                key={service._id}
                className="overflow-hidden rounded-xl border border-[#EAE4DC] bg-white transition-colors hover:border-[#98745B]"
              >
                {/* Service Image */}
                <div className="h-52 overflow-hidden bg-[#F3EFE9]">
                  <img
                    src={service.image}
                    alt={service.title}
                    className="h-full w-full object-cover"
                  />
                </div>

                {/* Card Content */}
                <div className="p-5">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#EAE1D7] px-3 py-1 text-xs font-medium text-[#806047]">
                      {service.category}
                    </span>

                    <span className="text-xs text-[#77716B]">
                      {service.serviceMode}
                    </span>
                  </div>

                  <h3 className="mb-2 text-lg font-semibold text-[#302820]">
                    {service.title}
                  </h3>

                  <p className="mb-4 line-clamp-2 min-h-10 text-sm leading-6 text-[#77716B]">
                    {service.description}
                  </p>

                  <div className="space-y-2 border-t border-[#EAE4DC] pt-4 text-sm text-[#77716B]">
                    <p>
                      <span className="font-medium text-[#302820]">
                        Technician:
                      </span>{" "}
                      {service.technicianName}
                    </p>

                    <p>
                      <span className="font-medium text-[#302820]">
                        Service Area:
                      </span>{" "}
                      {service.serviceArea}
                    </p>

                    <p>
                      <span className="font-medium text-[#302820]">
                        Duration:
                      </span>{" "}
                      {service.estimatedDuration}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#EAE4DC] pt-4">
                    <div>
                      <p className="text-xs text-[#77716B]">
                        Starting from
                      </p>

                      <p className="text-xl font-bold text-[#806047]">
                        ${service.basePrice}
                      </p>
                    </div>

                    <Link
                      href={`/services/${service._id}`}
                      className="rounded-lg bg-[#806047] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#684A35]"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* No Results */}
        {!loading && !error && filteredServices.length === 0 && (
          <div className="py-20 text-center">
            <h3 className="text-xl font-semibold text-[#302820]">
              No services found
            </h3>

            <p className="mt-2 text-sm text-[#77716B]">
              Try another search term or select a different category.
            </p>

            <button
              type="button"
              onClick={clearFilters}
              className="mt-5 rounded-lg bg-[#806047] px-5 py-2.5 text-sm text-white"
            >
              Clear Filters
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
