import Link from "next/link";

type Service = {
  _id: string;
  title: string;
  category: string;
  image: string;
  basePrice: number;
  serviceMode: string;
  technicianName: string;
};

async function getFeaturedServices(): Promise<Service[]> {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/featured-services`,
      { cache: "no-store" }
    );

    if (!response.ok) {
      throw new Error("Failed to fetch services");
    }

    return await response.json();
  } catch (error) {
    console.error("Featured services error:", error);
    return [];
  }
}

export default async function FeaturedServices() {
  const services = await getFeaturedServices();

  return (
    <section className="py-20 bg-[#FFF8EC]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">

        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-[#B17A20] mb-2">
              Trusted repair solutions
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#302820]">
              Featured Services
            </h2>
            <p className="text-[#8B7968] mt-3 max-w-xl">
              Find the right repair service and let our skilled technicians
              take care of the rest.
            </p>
          </div>

          <Link
            href="/services"
            className="btn bg-[#FFC928] text-[#302820] border-none shadow-none hover:bg-[#F4AD18] hover:shadow-none"
          >
            Explore All Services
          </Link>
        </div>

        {services.length === 0 ? (
          <div className="bg-white border border-[#E9DDCC] rounded-2xl p-10 text-center">
            <h3 className="text-xl font-semibold text-[#302820]">
              No services available yet
            </h3>
            <p className="text-[#8B7968] mt-2">
              Please check back soon for available repair services.
            </p>
            <Link
              href="/services"
              className="btn mt-5 bg-[#FFC928] text-[#302820] border-none shadow-none hover:bg-[#F4AD18]"
            >
              Browse Services
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service) => (
              <div
                key={service._id}
                className="card bg-white border border-[#E9DDCC] rounded-2xl overflow-hidden h-full"
              >
                <figure className="h-52 bg-[#F3E6D4]">
                  <img
                    src={service.image}
                    alt={service.title}
                    className="w-full h-full object-cover"
                  />
                </figure>

                <div className="card-body p-5 flex flex-col">
                  <div className="flex items-center justify-between gap-2">
                    <span className="badge bg-[#F3E6D4] text-[#6F5138] border-none px-3 py-3">
                      {service.category}
                    </span>
                    <span className="text-xs text-[#8B7968]">
                      {service.serviceMode}
                    </span>
                  </div>

                  <h3 className="card-title text-lg text-[#302820] mt-2 min-h-14">
                    {service.title}
                  </h3>

                  <p className="text-sm text-[#8B7968]">
                    Technician:{" "}
                    <span className="font-semibold text-[#302820]">
                      {service.technicianName}
                    </span>
                  </p>

                  <div className="flex items-center justify-between mt-auto pt-5">
                    <div>
                      <p className="text-xs text-[#8B7968]">Starting from</p>
                      <p className="text-xl font-bold text-[#302820]">
                        ${service.basePrice}
                      </p>
                    </div>

                    <Link
                      href={`/services/${service._id}`}
                      className="btn btn-sm bg-[#FFC928] text-[#302820] border-none shadow-none hover:bg-[#F4AD18] hover:shadow-none"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
