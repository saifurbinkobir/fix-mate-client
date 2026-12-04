"use client";

import { AlertTriangle, RefreshCw } from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type ErrorPageProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-16 sm:px-6">
      <section className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:p-10">
        <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-amber-100 text-amber-700">
          <AlertTriangle className="size-8" aria-hidden="true" />
        </div>

        <h1 className="mt-6 text-2xl font-semibold text-slate-950">
          Something went wrong
        </h1>
        <p className="mt-3 text-slate-600">
          We could not load this page. Please try again. If the problem keeps
          happening, come back a little later.
        </p>

        {/* Show the server-provided reason when there is one, without a stack trace. */}
        {error.message ? (
          <p className="mt-4 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-500">
            {error.message}
          </p>
        ) : null}

        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={reset}
            className={cn(buttonVariants(), "h-10 bg-teal-800 px-5 hover:bg-teal-700")}
          >
            <RefreshCw className="size-4" aria-hidden="true" />
            Try again
          </button>
          <Link
            href="/"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "h-10 bg-white px-5"
            )}
          >
            Back to Home
          </Link>
        </div>
      </section>
    </main>
  );
}
