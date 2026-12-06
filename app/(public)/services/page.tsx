


import Link from "next/link";
import { Suspense } from "react";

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
  createdAt: string;
};

type SearchParams = {
  search?: string;
  category?: string;
  serviceMode?: string;
  sort?: string;
};

const categories = [
  "Smartphone",
  "Laptop & PC",
  "AC",
  "Refrigerator",
  "TV",
  "Washing Machine",
  "Electrical",
];

const serviceModes = ["Home Visit", "Shop Drop-off"];

const validSorts = ["newest", "price-low", "price-high"];

// Outer page component
export default function ServicesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF9F6] px-5 py-20 text-center">
          <p className="text-[#77716B]">Loading services...</p>
        </div>
      }
    >
      <ServicesContent searchParams={searchParams} />
    </Suspense>
  );
}

// All dynamic data access happens inside this component
async function ServicesContent({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;

  // Read filters from URL
  const search = params.search || "";

  const category = categories.includes(params.category || "")
    ? params.category!
    : "";

  const serviceMode = serviceModes.includes(params.serviceMode || "")
    ? params.serviceMode!
    : "";

  const sort = validSorts.includes(params.sort || "")
    ? params.sort!
    : "newest";

  // Build backend query
  const queryParams = new URLSearchParams();

  if (search) queryParams.set("search", search);
  if (category) queryParams.set("category", category);
  if (serviceMode) queryParams.set("serviceMode", serviceMode);

  queryParams.set("sort", sort);

  let services: Service[] = [];
  let error = "";

  try {
    const apiUrl =
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

    const response = await fetch(
      `${apiUrl}/services?${queryParams.toString()}`,
      { cache: "no-store" }
    );

    if (!response.ok) {
      throw new Error("Failed to fetch services");
    }

    const data = await response.json();

    if (!Array.isArray(data)) {
      throw new Error("Invalid services data");
    }

    services = data;
  } catch (err) {
    console.error("Services fetch error:", err);
    error = "Unable to load services. Please try again later.";
  }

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
          Find trusted technicians for your repair and maintenance needs.
        </p>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-12">
        {/* Search and Filters */}
        <form
          action="/services"
          method="GET"
          className="mb-10 rounded-xl border border-[#EAE4DC] bg-white p-5"
        >
          <label className="mb-2 block text-sm font-semibold text-[#302820]">
            Search services
          </label>

          <input
            type="search"
            name="search"
            defaultValue={search}
            placeholder="Search by service title or category..."
            className="mb-5 w-full rounded-lg border border-[#EAE4DC] px-4 py-3 text-sm outline-none focus:border-[#98745B]"
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-2 block text-sm font-semibold">
                Category
              </label>

              <select
                name="category"
                defaultValue={category}
                className="w-full rounded-lg border border-[#EAE4DC] bg-white px-4 py-3 text-sm"
              >
                <option value="">All Categories</option>

                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Service Mode
              </label>

              <select
                name="serviceMode"
                defaultValue={serviceMode}
                className="w-full rounded-lg border border-[#EAE4DC] bg-white px-4 py-3 text-sm"
              >
                <option value="">All Service Modes</option>

                {serviceModes.map((mode) => (
                  <option key={mode} value={mode}>
                    {mode}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Sort By
              </label>

              <select
                name="sort"
                defaultValue={sort}
                className="w-full rounded-lg border border-[#EAE4DC] bg-white px-4 py-3 text-sm"
              >
                <option value="newest">Newest</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
              </select>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="submit"
              className="rounded-lg bg-[#FFC928] px-6 py-3 font-semibold text-[#302820] hover:bg-[#F4AD18]"
            >
              Apply Filters
            </button>

            <Link
              href="/services"
              className="rounded-lg border border-[#EAE4DC] px-6 py-3 text-sm font-semibold hover:bg-[#F3EFE9]"
            >
              Clear Filters
            </Link>
          </div>
        </form>

        {/* Results Heading */}
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-[#302820]">
            {category || "All Services"}
          </h2>

          <p className="mt-1 text-sm text-[#77716B]">
            {services.length} services found
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="py-16 text-center text-red-500">
            {error}
          </div>
        )}

        {/* Service Cards */}
        {!error && services.length > 0 && (
          <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <div
                key={service._id}
                className="overflow-hidden rounded-xl border border-[#EAE4DC] bg-white hover:border-[#98745B]"
              >
                <div className="h-52 overflow-hidden bg-[#F3EFE9]">
                  <img
                    src={service.image}
                    alt={service.title}
                    className="h-full w-full object-cover"
                  />
                </div>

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

                  <p className="mb-4 line-clamp-2 min-h-10 text-sm text-[#77716B]">
                    {service.description}
                  </p>

                  <div className="space-y-2 border-t border-[#EAE4DC] pt-4 text-sm text-[#77716B]">
                    <p>
                      <strong className="text-[#302820]">Technician:</strong>{" "}
                      {service.technicianName}
                    </p>

                    <p>
                      <strong className="text-[#302820]">Duration:</strong>{" "}
                      {service.estimatedDuration}
                    </p>

                    <p>
                      <strong className="text-[#302820]">Area:</strong>{" "}
                      {service.serviceArea}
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
                      className="rounded-lg bg-[#806047] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#684A35]"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty Results */}
        {!error && services.length === 0 && (
          <div className="py-20 text-center">
            <h3 className="text-xl font-semibold text-[#302820]">
              No services found
            </h3>

            <p className="mt-2 text-sm text-[#77716B]">
              Try changing your search or filters.
            </p>

            <Link
              href="/services"
              className="mt-5 inline-block rounded-lg bg-[#FFC928] px-5 py-3 font-semibold"
            >
              Clear Filters
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}
