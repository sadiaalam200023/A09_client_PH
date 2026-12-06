
import Link from "next/link";
import {
  FaWrench,
  FaGoogle,
  FaEnvelope,
  FaLock,
  FaUser,
  FaArrowRight,
} from "react-icons/fa6";

export default function SignUpPage() {
  return (
    <main className="min-h-[80vh] bg-[#FFF8EC] flex items-center justify-center px-5 py-16">
      <div className="w-full max-w-5xl grid md:grid-cols-2 bg-white rounded-3xl border border-[#E9DDCC] overflow-hidden">

        {/* Left information panel */}
        <div className="bg-[#FFC928] p-8 sm:p-12 flex flex-col justify-between">
          <Link href="/" className="flex items-center gap-2">
            <span className="bg-[#302820] text-[#FFC928] p-2 rounded-xl">
              <FaWrench size={22} />
            </span>
            <span className="text-2xl font-extrabold text-[#302820]">
              FixMate
            </span>
          </Link>

          <div className="py-12">
            <p className="text-sm font-bold uppercase tracking-widest text-[#6F5138] mb-4">
              Join FixMate
            </p>

            <h1 className="text-4xl sm:text-5xl font-extrabold text-[#302820] leading-tight">
              Repairs made simple.
            </h1>

            <p className="mt-5 text-[#5F4A32] leading-relaxed max-w-sm">
              Create your account and discover a simpler way to find
              reliable repair services and skilled technicians.
            </p>
          </div>

          <p className="text-sm text-[#6F5138]">
            Your trusted partner for everyday repairs.
          </p>
        </div>

        {/* Sign-up form */}
        <div className="p-8 sm:p-12 flex flex-col justify-center">
          <div className="mb-7">
            <h2 className="text-3xl font-bold text-[#302820]">
              Create an account
            </h2>
            <p className="text-[#8B7968] mt-2">
              Fill in your details to get started.
            </p>
          </div>

          <form className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-[#302820] mb-2">
                Full name
              </label>
              <div className="flex items-center gap-3 border border-[#E9DDCC] rounded-xl px-4 bg-[#FFFDF9] focus-within:border-[#D6A51E]">
                <FaUser className="text-[#8B7968]" />
                <input
                  type="text"
                  placeholder="Your full name"
                  className="w-full py-3 bg-transparent outline-none text-[#302820]"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#302820] mb-2">
                Email address
              </label>
              <div className="flex items-center gap-3 border border-[#E9DDCC] rounded-xl px-4 bg-[#FFFDF9] focus-within:border-[#D6A51E]">
                <FaEnvelope className="text-[#8B7968]" />
                <input
                  type="email"
                  placeholder="you@example.com"
                  className="w-full py-3 bg-transparent outline-none text-[#302820]"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#302820] mb-2">
                Password
              </label>
              <div className="flex items-center gap-3 border border-[#E9DDCC] rounded-xl px-4 bg-[#FFFDF9] focus-within:border-[#D6A51E]">
                <FaLock className="text-[#8B7968]" />
                <input
                  type="password"
                  placeholder="Create a password"
                  className="w-full py-3 bg-transparent outline-none text-[#302820]"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#302820] mb-2">
                Account type
              </label>
              <select
                defaultValue="customer"
                className="select w-full bg-[#FFFDF9] border-[#E9DDCC] rounded-xl text-[#302820] focus:outline-none focus:border-[#D6A51E]"
              >
                <option value="customer">Customer</option>
                <option value="technician">Technician</option>
              </select>
            </div>

            <button
              type="button"
              className="btn w-full bg-[#FFC928] text-[#302820] border-none rounded-xl font-bold shadow-none hover:bg-[#F4AD18] hover:shadow-none mt-2"
            >
              Create Account <FaArrowRight />
            </button>
          </form>

          <div className="flex items-center gap-3 my-5">
            <div className="h-px bg-[#E9DDCC] flex-1" />
            <span className="text-xs text-[#8B7968]">OR</span>
            <div className="h-px bg-[#E9DDCC] flex-1" />
          </div>

          <button
            type="button"
            className="btn w-full bg-white text-[#302820] border border-[#E9DDCC] rounded-xl shadow-none hover:bg-[#FFF8EC] hover:shadow-none"
          >
            <FaGoogle /> Sign up with Google
          </button>

          <p className="text-center text-sm text-[#8B7968] mt-7">
            Already have an account?{" "}
            <Link
              href="/sign-in"
              className="font-bold text-[#9B6A13] hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
