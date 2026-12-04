import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Clock,
  CreditCard,
  Home,
  MapPin,
  ShieldCheck,
  Store,
  Wrench,
} from "lucide-react";

import HowItWorks from "@/components/home/how-it-works";
import { buttonVariants } from "@/components/ui/button";
import { HERO_IMAGE_URL } from "@/lib/constants";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "About FixMate | Trusted Repairs, Made Simple",
  description:
    "Learn how FixMate connects customers with verified repair technicians for phones, computers, and home appliances, with payment only after the job is complete.",
};

const values = [
  {
    title: "Verified technicians",
    description:
      "Every technician is reviewed before their services appear on FixMate, so you know who is coming to help.",
    icon: BadgeCheck,
  },
  {
    title: "Pay after completion",
    description:
      "You pay only when the repair is finished and you can see the final amount. No advance payment is required.",
    icon: CreditCard,
  },
  {
    title: "Clear from start to finish",
    description:
      "Track every request from requested to completed, and see the payment status in one place.",
    icon: ShieldCheck,
  },
];

const serviceModes = [
  {
    title: "Home Visit",
    description:
      "A technician comes to your address at the time you choose. Best for large appliances and electrical work.",
    icon: Home,
  },
  {
    title: "Shop Drop-off",
    description:
      "Drop the device at the technician's shop and collect it when the repair is done. Best for phones and laptops.",
    icon: Store,
  },
];

export default function AboutPage() {
  return (
    <main>
      {/* Introduction */}
      <section className="bg-white py-16 sm:py-20" aria-labelledby="about-heading">
        <div className="mx-auto grid w-full max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-teal-50 px-4 py-2 text-sm font-semibold text-teal-800">
              <Wrench className="size-4" aria-hidden="true" />
              About FixMate
            </p>

            <h1
              id="about-heading"
              className="mt-5 text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl"
            >
              Repairs made simple, honest, and stress-free.
            </h1>

            <p className="mt-5 text-base leading-8 text-slate-600 sm:text-lg">
              FixMate is an on-demand repair platform for phones, computers, and
              home appliances. We connect you with verified technicians, keep
              the job status clear, and let you pay only after the work is
              complete.
            </p>

            <p className="mt-4 text-base leading-8 text-slate-600">
              No more guessing who to call, what it will cost, or whether the job
              was done. Send a request, follow it in your dashboard, and pay
              when you are satisfied.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/services"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "bg-teal-800 text-white hover:bg-teal-700"
                )}
              >
                Browse Repair Services
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href="/sign-up"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "bg-white"
                )}
              >
                Create an account
              </Link>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-xl lg:mx-0">
            <div className="absolute -inset-4 rounded-[2rem] bg-teal-100/70 blur-2xl" aria-hidden="true" />
            <div className="relative overflow-hidden rounded-[2rem] border border-slate-200 bg-slate-100 shadow-xl">
              <div className="relative aspect-[4/3]">
                <Image
                  src={HERO_IMAGE_URL}
                  alt="Technician repairing a device with precision tools"
                  fill
                  sizes="(max-width: 1024px) 100vw, 45vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* What we promise */}
      <section className="bg-slate-50 py-16 sm:py-20" aria-labelledby="values-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal-700">
              What we promise
            </p>
            <h2
              id="values-heading"
              className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl"
            >
              Trust is built into every repair.
            </h2>
            <p className="mt-4 text-base leading-7 text-slate-600">
              FixMate is designed around the things customers worry about most:
              who does the work, what it costs, and when to pay.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {values.map((value) => {
              const Icon = value.icon;

              return (
                <article
                  key={value.title}
                  className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <span className="flex size-12 items-center justify-center rounded-xl bg-teal-50 text-teal-800">
                    <Icon className="size-6" aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 text-lg font-semibold text-slate-950">
                    {value.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    {value.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* The same four steps shown on the home page */}
      <HowItWorks />

      {/* How repairs happen */}
      <section className="bg-white py-16 sm:py-20" aria-labelledby="modes-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal-700">
              Repair options
            </p>
            <h2
              id="modes-heading"
              className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl"
            >
              Choose what works for you.
            </h2>
            <p className="mt-4 text-base leading-7 text-slate-600">
              Each service explains where the repair happens, so there are no
              surprises on the day.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {serviceModes.map((mode) => {
              const Icon = mode.icon;

              return (
                <article
                  key={mode.title}
                  className="flex h-full flex-col rounded-2xl border border-slate-200 bg-slate-50 p-6"
                >
                  <span className="flex size-12 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
                    <Icon className="size-6" aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 text-lg font-semibold text-slate-950">
                    {mode.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    {mode.description}
                  </p>
                </article>
              );
            })}
          </div>

          <div className="mt-8 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 size-5 shrink-0 text-teal-700" aria-hidden="true" />
              <p className="text-sm leading-6 text-slate-600">
                Availability depends on the technician&apos;s service area,
                shown on every service page. You can send requests at any time.
              </p>
            </div>
            <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
              <Clock className="size-4 text-teal-700" aria-hidden="true" />
              Request anytime
            </div>
          </div>
        </div>
      </section>

      {/* Final call to action */}
      <section className="bg-teal-900 py-16 text-white sm:py-20">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Ready to get it fixed?
            </h2>
            <p className="mt-3 text-base leading-7 text-teal-100">
              Find the right service, send a request, and pay only after the job
              is complete.
            </p>
          </div>
          <Link
            href="/services"
            className={cn(
              buttonVariants({ size: "lg" }),
              "shrink-0 bg-amber-400 text-slate-950 hover:bg-amber-300"
            )}
          >
            Find a Technician
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </main>
  );
}
