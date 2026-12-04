import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { XCircle } from "lucide-react";

import { LoadingState } from "@/components/shared/loading-state";
import { buttonVariants } from "@/components/ui/button";
import { requireCustomer } from "@/lib/customer-guard";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Payment Cancelled | FixMate",
  description: "Your FixMate payment was cancelled.",
};

// The guard reads the session, so it sits inside Suspense.
async function PaymentCancelContent() {
  await requireCustomer("/payment/cancel");

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
      <section className="mx-auto max-w-2xl space-y-6">
        <header>
          <p className="text-sm font-medium text-teal-700">Payment</p>
          <h1 className="mt-1 text-3xl font-semibold text-slate-950">
            Payment cancelled
          </h1>
        </header>

        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6">
          <p className="flex items-center gap-2 font-semibold text-amber-900">
            <XCircle className="size-5" aria-hidden="true" />
            You cancelled this payment
          </p>
          <p className="mt-2 text-sm text-amber-900/80">
            No money was taken and nothing was saved. Your booking is still
            waiting for payment, so you can try again whenever you are ready.
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="/dashboard/customer/bookings"
              className={cn(buttonVariants(), "bg-teal-800 hover:bg-teal-700")}
            >
              Try Again
            </Link>
            <Link
              href="/dashboard/customer"
              className={cn(buttonVariants({ variant: "outline" }), "bg-white")}
            >
              Back to Dashboard
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

function PaymentCancelFallback() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
      <section className="mx-auto max-w-2xl space-y-6">
        <LoadingState label="Checking your access..." />
      </section>
    </main>
  );
}

// Stripe sends the customer here when they close the checkout page.
// Nothing is saved to the database on this page.
export default function PaymentCancelPage() {
  return (
    <Suspense fallback={<PaymentCancelFallback />}>
      <PaymentCancelContent />
    </Suspense>
  );
}
