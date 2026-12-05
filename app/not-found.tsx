
import Link from "next/link";
import { FaWrench, FaHouse, FaArrowRight } from "react-icons/fa6";

export default function NotFound() {
  return (
    <main className="min-h-[75vh] bg-[#FFF8EC] flex items-center justify-center px-5 py-16">
      <div className="max-w-xl w-full text-center">

        <div className="mx-auto w-24 h-24 rounded-3xl bg-[#FFC928] flex items-center justify-center text-[#302820] mb-8">
          <FaWrench size={42} />
        </div>

        <p className="text-sm font-bold tracking-[0.25em] text-[#A47727] mb-3">
          ERROR 404
        </p>

        <h1 className="text-6xl sm:text-7xl font-extrabold text-[#302820]">
          Oops!
        </h1>

        <h2 className="text-2xl font-bold text-[#302820] mt-4">
          This page needs a little fixing.
        </h2>

        <p className="text-[#8B7968] mt-4 leading-relaxed">
          The page you are looking for may have been moved,
          removed, or doesnot exist.
        </p>

        <div className="flex flex-col sm:flex-row justify-center gap-3 mt-8">
          <Link
            href="/"
            className="btn bg-[#FFC928] text-[#302820] border-none shadow-none hover:bg-[#F4AD18] hover:shadow-none"
          >
            <FaHouse /> Back to Home
          </Link>

          <Link
            href="/services"
            className="btn bg-white text-[#302820] border border-[#E9DDCC] shadow-none hover:bg-[#F3E6D4] hover:shadow-none"
          >
            Explore Services <FaArrowRight />
          </Link>
        </div>

      </div>
    </main>
  );
}
