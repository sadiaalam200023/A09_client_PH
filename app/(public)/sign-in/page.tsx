

"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import {
  FaWrench,
  FaGoogle,
  FaEnvelope,
  FaLock,
  FaArrowRight,
} from "react-icons/fa6";
import { authClient } from "@/lib/auth-client";

export default function SignInPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignIn = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      setLoading(true);

      const { data, error: signInError } =
        await authClient.signIn.email({
          email,
          password,
        });

      if (signInError) {
        toast.error(
          signInError.message || "Invalid email or password"
        );
        return;
      }

      toast.success("Signed in successfully!");

      const accountType = data?.user?.accountType;

      const userRole = data?.user?.role;


const dashboardLink =
  userRole === "admin"
    ? "/dashboard/admin"
    : accountType === "technician"
      ? "/dashboard/technician"
      : "/dashboard/user";

router.push(dashboardLink);

      router.refresh();

    } catch (err) {
      console.error("Sign-in error:", err);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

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
              Welcome back
            </p>

            <h1 className="text-4xl sm:text-5xl font-extrabold text-[#302820] leading-tight">
              Lets get things fixed.
            </h1>

            <p className="mt-5 text-[#5F4A32] leading-relaxed max-w-sm">
              Sign in to manage your repair requests, connect with
              technicians, and keep your home running smoothly.
            </p>
          </div>

          <p className="text-sm text-[#6F5138]">
            Reliable repairs. Less hassle. More peace of mind.
          </p>
        </div>

        {/* Sign-in form */}
        <div className="p-8 sm:p-12 flex flex-col justify-center">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-[#302820]">
              Sign in
            </h2>
            <p className="text-[#8B7968] mt-2">
              Enter your details to access your account.
            </p>
          </div>

          <form onSubmit={handleSignIn} className="space-y-5">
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
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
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
                  placeholder="Enter your password"
                  className="w-full py-3 bg-transparent outline-none text-[#302820]"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="flex justify-end">
              <span className="text-sm text-[#8B7968]">
                Forgot password?
              </span>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn w-full bg-[#FFC928] text-[#302820] border-none rounded-xl font-bold shadow-none hover:bg-[#F4AD18] hover:shadow-none disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign In"}
              {!loading && <FaArrowRight />}
            </button>
          </form>

          <div className="flex items-center gap-3 my-6">
            <div className="h-px bg-[#E9DDCC] flex-1" />
            <span className="text-xs text-[#8B7968]">OR</span>
            <div className="h-px bg-[#E9DDCC] flex-1" />
          </div>

          <button
            type="button"
            disabled
            className="btn w-full bg-white text-[#302820] border border-[#E9DDCC] rounded-xl shadow-none hover:bg-[#FFF8EC] hover:shadow-none"
          >
            <FaGoogle /> Continue with Google
          </button>

          <p className="text-center text-sm text-[#8B7968] mt-8">
            Dont have an account?{" "}
            <Link
              href="/sign-up"
              className="font-bold text-[#9B6A13] hover:underline"
            >
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}

