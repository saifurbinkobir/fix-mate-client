import { ArrowLeft, Search, Wrench } from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function NotFoundPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-16 sm:px-6">
      <section className="w-full max-w-xl text-center">
        <div className="relative mx-auto flex size-28 items-center justify-center rounded-full bg-teal-50">
          <Wrench className="size-14 text-teal-700" aria-hidden="true" />
          <span className="absolute -right-2 -top-2 flex size-10 items-center justify-center rounded-full bg-amber-400 text-sm font-bold text-slate-950">
            404
          </span>
        </div>

        <h1 className="mt-6 text-3xl font-semibold text-slate-950 sm:text-4xl">
          This page needs a repair
        </h1>
        <p className="mt-3 text-slate-600">
          The page you are looking for does not exist, or it may have been moved.
          Let us take you back to something that works.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/"
            className={cn(buttonVariants(), "h-10 bg-teal-800 px-5 hover:bg-teal-700")}
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to Home
          </Link>
          <Link
            href="/services"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "h-10 bg-white px-5"
            )}
          >
            <Search className="size-4" aria-hidden="true" />
            Browse Services
          </Link>
        </div>
      </section>
    </main>
  );
}
