"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, XCircle } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { verifyPayment } from "@/lib/payment-api";
import { cn } from "@/lib/utils";
import type { Payment } from "@/types";

function PaymentResult() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id") ?? "";

  const [payment, setPayment] = useState<Payment | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(Boolean(sessionId));

  useEffect(() => {
    if (!sessionId) return;

    // Ignore a late response if the page is left before it arrives.
    let isActive = true;

    async function verify() {
      try {
        const verifiedPayment = await verifyPayment(sessionId);
        if (isActive) setPayment(verifiedPayment);
      } catch (error) {
        if (isActive) {
          setErrorMessage(
            error instanceof Error ? error.message : "Unable to verify the payment."
          );
        }
      } finally {
        if (isActive) setIsLoading(false);
      }
    }

    verify();
    return () => {
      isActive = false;
    };
  }, [sessionId]);

  if (!sessionId) {
    return (
      <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-700">
        This page needs a Stripe session id. Open My Bookings and use Pay Now.
      </p>
    );
  }

  if (isLoading) {
    return <p className="text-slate-600">Checking your payment with Stripe...</p>;
  }

  if (errorMessage) {
    return (
      <div className="rounded-xl bg-red-50 p-5 text-red-700" role="alert">
        <p className="flex items-center gap-2 font-semibold">
          <XCircle className="size-5" aria-hidden="true" />
          We could not confirm this payment
        </p>
        <p className="mt-2 text-sm">{errorMessage}</p>
        <Link href="/dashboard/customer/bookings" className="mt-4 inline-block font-semibold underline">
          Back to My Bookings
        </Link>
      </div>
    );
  }

  if (!payment) {
    return <p className="text-slate-600">No payment details were returned.</p>;
  }

  return (
    <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
      <p className="flex items-center gap-2 font-semibold text-emerald-800">
        <CheckCircle2 className="size-5" aria-hidden="true" />
        Payment received
      </p>

      <dl className="mt-4 space-y-2 text-sm text-slate-700">
        <div className="flex justify-between gap-4">
          <dt className="text-slate-500">Service</dt>
          <dd className="font-medium text-slate-900">{payment.serviceTitle}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-slate-500">Amount paid</dt>
          <dd className="font-medium text-slate-900">${payment.amount.toFixed(2)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-slate-500">Transaction ID</dt>
          <dd className="truncate font-mono text-xs text-slate-900">{payment.transactionId}</dd>
        </div>
      </dl>

      <Link
        href="/dashboard/customer/bookings"
        className={cn(buttonVariants(), "mt-5 bg-teal-800 hover:bg-teal-700")}
      >
        Back to My Bookings
      </Link>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
      <section className="mx-auto max-w-2xl space-y-6">
        <header>
          <p className="text-sm font-medium text-teal-700">Payment</p>
          <h1 className="mt-1 text-3xl font-semibold text-slate-950">Payment result</h1>
          <p className="mt-2 text-slate-600">We check the payment with Stripe before saving it.</p>
        </header>

        {/* useSearchParams needs a Suspense boundary in Next.js 16. */}
        <Suspense fallback={<p className="text-slate-600">Loading payment details...</p>}>
          <PaymentResult />
        </Suspense>
      </section>
    </main>
  );
}
