import type { Metadata } from "next";

import PaymentSuccess from "@/components/payments/payment-success";
import { requireCustomer } from "@/lib/customer-guard";

export const metadata: Metadata = {
  title: "Payment Success | FixMate",
  description: "Confirm your FixMate payment result.",
};

type PaymentSuccessPageProps = {
  searchParams: Promise<{ session_id?: string | string[] }>;
};

export default async function PaymentSuccessPage({
  searchParams,
}: PaymentSuccessPageProps) {
  const { session_id } = await searchParams;
  const sessionId = typeof session_id === "string" ? session_id : "";

  // Send the customer back to this exact URL after signing in.
  const redirectPath = sessionId
    ? `/payment/success?session_id=${encodeURIComponent(sessionId)}`
    : "/payment/success";

  await requireCustomer(redirectPath);

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
      <section className="mx-auto max-w-2xl space-y-6">
        <header>
          <p className="text-sm font-medium text-teal-700">Payment</p>
          <h1 className="mt-1 text-3xl font-semibold text-slate-950">
            Payment result
          </h1>
          <p className="mt-2 text-slate-600">
            We check the payment with Stripe before saving it.
          </p>
        </header>

        <PaymentSuccess sessionId={sessionId} />
      </section>
    </main>
  );
}
