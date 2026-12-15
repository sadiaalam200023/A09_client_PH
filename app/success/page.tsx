
import { redirect } from "next/navigation";
import { stripe } from "@/lib/stripe";

interface SuccessPageProps {
  searchParams: Promise<{
    session_id?: string;
  }>;
}

export default async function SuccessPage({
  searchParams,
}: SuccessPageProps) {
  const { session_id } = await searchParams;

  if (!session_id) {
    throw new Error("Please provide a valid session_id.");
  }

  const session = await stripe.checkout.sessions.retrieve(session_id, {
    expand: ["line_items", "payment_intent"],
  });

  const { status, customer_details } = session;

  if (status === "open") {
    redirect("/");
  }

  if (status === "complete") {
    return (
      <section
        id="success"
        className="min-h-screen flex items-center justify-center bg-[#FFF8EC] px-4"
      >
        <div className="w-full max-w-lg rounded-xl border border-[#E9DDCC] bg-white p-8 text-center">
          <h1 className="mb-4 text-2xl font-bold text-[#302820]">
            Payment Successful!
          </h1>

          <p className="text-[#806047]">
            Thank you for your payment! A confirmation email will be sent to{" "}
            <strong>{customer_details?.email || "your email address"}</strong>.
          </p>

          <p className="mt-4 text-sm text-[#806047]">
            If you have any questions, please contact our support team.
          </p>

          <a
            href="/dashboard/user/bookings"
            className="btn mt-6 border-none bg-[#FFC928] text-[#302820] hover:bg-[#f0b900]"
          >
            View My Bookings
          </a>
        </div>
      </section>
    );
  }

  return redirect("/");
}
