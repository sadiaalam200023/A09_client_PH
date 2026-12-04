

import Link from "next/link";
import FeaturedServices from "@/app/components/shared/home/Featuredservices";
import {
  FaSearch,
  FaClipboardList,
  FaTools,
  FaCreditCard,
  FaMobileAlt,
  FaLaptop,
  FaSnowflake,
  FaRegLightbulb,
  FaTv,
  FaTint,
  FaBolt,
  FaUserCheck,
  FaCheckCircle,
  FaShieldAlt,
} from "react-icons/fa";

const categories = [
  { name: "Smartphone", icon: FaMobileAlt },
  { name: "Laptop & PC", icon: FaLaptop },
  { name: "AC", icon: FaSnowflake },
  { name: "Refrigerator", icon: FaTint },
  { name: "TV", icon: FaTv },
  { name: "Washing Machine", icon: FaTools },
  { name: "Electrical", icon: FaBolt },
];

const steps = [
  {
    number: "01",
    title: "Find a Service",
    description: "Browse repair services and choose the one that suits your needs.",
    icon: FaSearch,
  },
  {
    number: "02",
    title: "Send a Request",
    description: "Tell us about your problem and submit your repair request.",
    icon: FaClipboardList,
  },
  {
    number: "03",
    title: "Get It Fixed",
    description: "Your technician accepts the job and takes care of the repair.",
    icon: FaTools,
  },
  {
    number: "04",
    title: "Pay After Completion",
    description: "Pay securely once your repair is completed.",
    icon: FaCreditCard,
  },
];

const trustPoints = [
  {
    icon: FaUserCheck,
    title: "Verified Technicians",
    description: "Choose from technician profiles and approved repair services.",
  },
  {
    icon: FaShieldAlt,
    title: "Reliable Service",
    description: "Clear booking statuses help you follow your repair request.",
  },
  {
    icon: FaCheckCircle,
    title: "Pay After Service",
    description: "Payment is available only after the technician completes the job.",
  },
];

export default function HomePage() {
  return (
    <main className="bg-[#FFF8EC]">

      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-[#F3E6D4]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">

            <div>
              <span className="inline-flex items-center gap-2 bg-white text-[#8B6335] rounded-full px-4 py-2 text-sm font-semibold mb-6">
                <span className="w-2 h-2 rounded-full bg-[#FFC928]"></span>
                Your trusted repair partner
              </span>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight text-[#302820]">
                Broken Device?
                <span className="block text-[#B17A20]">
                  We Fix It.
                </span>
              </h1>

              <p className="text-[#756556] text-base sm:text-lg leading-relaxed mt-6 max-w-xl">
                Get your home appliances and devices back in shape with
                reliable repair services from skilled technicians.
                Simple booking, dependable repairs, and payment after service.
              </p>

              <form
                action="/services"
                method="GET"
                className="mt-8 bg-white p-2 rounded-xl border border-[#E9DDCC] flex flex-col sm:flex-row gap-2 max-w-xl"
              >
                <input
                  type="text"
                  name="search"
                  placeholder="What needs fixing today?"
                  className="input input-ghost flex-1 w-full bg-transparent border-none outline-none focus:outline-none text-[#302820] placeholder:text-[#A99A89]"
                />

                <button
                  type="submit"
                  className="btn bg-[#FFC928] text-[#302820] border-none shadow-none hover:bg-[#F4AD18] hover:shadow-none"
                >
                  <FaSearch />
                  Find a Service
                </button>
              </form>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-3 mt-7 text-sm text-[#756556]">
                <span className="flex items-center gap-2">
                  <FaCheckCircle className="text-[#B17A20]" />
                  Skilled technicians
                </span>
                <span className="flex items-center gap-2">
                  <FaCheckCircle className="text-[#B17A20]" />
                  Easy booking
                </span>
                <span className="flex items-center gap-2">
                  <FaCheckCircle className="text-[#B17A20]" />
                  Pay after repair
                </span>
              </div>
            </div>

            {/* Hero image */}
            <div className="relative">
              <div className="absolute -top-5 -right-4 w-28 h-28 bg-[#FFC928] rounded-full opacity-70 blur-2xl"></div>

              <div className="relative rounded-3xl overflow-hidden border-8 border-white bg-[#EAD5BC]">
                <img
                  src="https://images.unsplash.com/photo-1581092921461-eab62e97a780?auto=format&fit=crop&w=1200&q=85"
                  alt="Technician repairing electronic equipment"
                  className="w-full h-[320px] sm:h-105 object-cover"
                />
              </div>

              <div className="absolute -bottom-5 -left-3 sm:left-0 bg-white rounded-xl p-4 border border-[#E9DDCC] max-w-[230px]">
                <p className="text-sm font-bold text-[#302820]">
                  Repairs made simpler
                </p>
                <p className="text-xs text-[#8B7968] mt-1">
                  Find help for the things you depend on every day.
                </p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* FEATURED SERVICES */}
      <FeaturedServices />

      {/* HOW IT WORKS */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">

          <div className="text-center max-w-2xl mx-auto mb-14">
            <p className="text-sm font-bold uppercase tracking-widest text-[#B17A20] mb-2">
              Simple process
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#302820]">
              How FixMate Works
            </h2>
            <p className="text-[#8B7968] mt-3">
              Getting something repaired shouldnot be complicated.
              Heres how you can get started.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((step, index) => {
              const Icon = step.icon;

              return (
                <div
                  key={step.number}
                  className="relative bg-[#FFF8EC] border border-[#E9DDCC] rounded-2xl p-6 text-center"
                >
                  <span className="text-sm font-bold text-[#B17A20]">
                    STEP {step.number}
                  </span>

                  <div className="w-16 h-16 mx-auto my-5 rounded-2xl bg-[#FFC928] flex items-center justify-center text-2xl text-[#302820]">
                    <Icon />
                  </div>

                  <h3 className="text-lg font-bold text-[#302820]">
                    {step.title}
                  </h3>

                  <p className="text-sm text-[#8B7968] leading-relaxed mt-3">
                    {step.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* POPULAR CATEGORIES */}
      <section className="py-20 bg-[#FFF8EC]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">

          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10">
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-[#B17A20] mb-2">
                What can we fix?
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold text-[#302820]">
                Explore Popular Categories
              </h2>
              <p className="text-[#8B7968] mt-3 max-w-xl">
                From everyday electronics to essential home appliances,
                find repair help in one place.
              </p>
            </div>

            <Link
              href="/services"
              className="font-semibold text-[#8B6335] hover:text-[#302820]"
            >
              View all services →
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {categories.map((category) => {
              const Icon = category.icon;

              return (
                <Link
                  key={category.name}
                  href={`/services?category=${encodeURIComponent(category.name)}`}
                  className="group bg-white border border-[#E9DDCC] rounded-2xl p-5 sm:p-7 flex flex-col items-center justify-center text-center hover:bg-[#F3E6D4] transition-colors"
                >
                  <div className="w-14 h-14 rounded-xl bg-[#FFC928] flex items-center justify-center text-2xl text-[#302820] mb-4 group-hover:bg-[#F4AD18]">
                    <Icon />
                  </div>

                  <h3 className="font-semibold text-[#302820]">
                    {category.name}
                  </h3>

                  <span className="text-xs text-[#8B7968] mt-2">
                    Explore services →
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* WHY CHOOSE FIXMATE */}
      <section className="py-20 bg-[#302820]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">

          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-sm font-bold uppercase tracking-widest text-[#FFC928] mb-2">
              The FixMate difference
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#FFF8EC]">
              Repair with Confidence
            </h2>
            <p className="text-[#D6C7B5] mt-3">
              A straightforward way to connect with repair professionals
              and keep track of your service.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {trustPoints.map((point) => {
              const Icon = point.icon;

              return (
                <div
                  key={point.title}
                  className="bg-[#40372E] border border-[#5A4B3D] rounded-2xl p-7 text-center"
                >
                  <div className="w-14 h-14 mx-auto rounded-xl bg-[#FFC928] flex items-center justify-center text-xl text-[#302820]">
                    <Icon />
                  </div>

                  <h3 className="text-xl font-bold text-[#FFF8EC] mt-5">
                    {point.title}
                  </h3>

                  <p className="text-sm text-[#D6C7B5] leading-relaxed mt-3">
                    {point.description}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="text-center mt-12">
            <Link
              href="/services"
              className="btn bg-[#FFC928] text-[#302820] border-none shadow-none hover:bg-[#F4AD18] hover:shadow-none"
            >
              Find Your Repair Service
            </Link>
          </div>
        </div>
      </section>

    </main>
  );
}
