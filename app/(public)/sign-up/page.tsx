


"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

import {
  FaWrench,
  FaGoogle,
  FaEnvelope,
  FaLock,
  FaUser,
  FaArrowRight,
} from "react-icons/fa6";
import { toast } from "react-toastify";
import { authClient } from "@/lib/auth-client";

type AccountType = "customer" | "technician";

export default function SignUpPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [accountType, setAccountType] =
    useState<AccountType>("customer");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSignUp = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (!/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
      setError(
        "Password must contain at least one uppercase and one lowercase letter."
      );
      return;
    }

    try {
      setLoading(true);

      const { error: signUpError } =
        await authClient.signUp.email({
          name,
          email,
          password,
          accountType,
        });

      if (signUpError) {
  toast.error(signUpError.message || "Failed to create account");
  return;
}

toast.success("Account created successfully!");
router.push(
  accountType === "technician"
    ? "/dashboard/technician"
    : "/dashboard/user"
);

      router.refresh();
    } catch (err) {
      console.error("Sign-up error:", err);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-[80vh] bg-[#FFF8EC] flex items-center justify-center px-5 py-16">
      <div className="w-full max-w-5xl grid md:grid-cols-2 bg-white rounded-3xl border border-[#E9DDCC] overflow-hidden">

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

        <div className="p-8 sm:p-12 flex flex-col justify-center">
          <div className="mb-7">
            <h2 className="text-3xl font-bold text-[#302820]">
              Create an account
            </h2>
            <p className="text-[#8B7968] mt-2">
              Fill in your details to get started.
            </p>
          </div>

          <form onSubmit={handleSignUp} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-[#302820] mb-2">
                Full name
              </label>
              <div className="flex items-center gap-3 border border-[#E9DDCC] rounded-xl px-4 bg-[#FFFDF9] focus-within:border-[#D6A51E]">
                <FaUser className="text-[#8B7968]" />
                <input
                  type="text"
                  placeholder="Your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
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
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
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
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full py-3 bg-transparent outline-none text-[#302820]"
                  required
                />
              </div>
              <p className="mt-1 text-xs text-[#8B7968]">
                At least 6 characters, including uppercase and lowercase letters.
              </p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#302820] mb-2">
                Account type
              </label>
              <select
                value={accountType}
                onChange={(e) =>
                  setAccountType(e.target.value as AccountType)
                }
                className="select w-full bg-[#FFFDF9] border-[#E9DDCC] rounded-xl text-[#302820] focus:outline-none focus:border-[#D6A51E]"
              >
                <option value="customer">Customer</option>
                <option value="technician">Technician</option>
              </select>
            </div>

            {error && (
              <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn w-full bg-[#FFC928] text-[#302820] border-none rounded-xl font-bold shadow-none hover:bg-[#F4AD18] hover:shadow-none mt-2 disabled:opacity-60"
            >
              {loading ? "Creating account..." : "Create Account"}
              {!loading && <FaArrowRight />}
            </button>
          </form>

          <div className="flex items-center gap-3 my-5">
            <div className="h-px bg-[#E9DDCC] flex-1" />
            <span className="text-xs text-[#8B7968]">OR</span>
            <div className="h-px bg-[#E9DDCC] flex-1" />
          </div>

          <button
            type="button"
            disabled
            className="btn w-full bg-white text-[#302820] border border-[#E9DDCC] rounded-xl shadow-none opacity-60 cursor-not-allowed"
          >
            <FaGoogle /> Google sign-up (coming soon)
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

