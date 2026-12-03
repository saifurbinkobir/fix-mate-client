import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, ShieldCheck, Wrench } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { HERO_IMAGE_URL } from "@/lib/constants";
import { cn } from "@/lib/utils";

export default function Hero() {
  return (
    <section className="overflow-hidden bg-slate-950 text-white">
      <div className="mx-auto grid min-h-[620px] w-full max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_0.9fr] lg:px-8 lg:py-20">
        <div className="max-w-2xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-teal-300/20 bg-teal-300/10 px-4 py-2 text-sm font-medium text-teal-100">
            <Wrench className="size-4" aria-hidden="true" />
            Reliable repairs, right when you need them
          </div>

          <h1 className="max-w-xl text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
            Broken Device? Get It Fixed by Verified Technicians.
          </h1>

          <p className="mt-6 max-w-xl text-base leading-8 text-slate-300 sm:text-lg">
            Connect with trusted repair professionals for phones, computers, and
            home appliances. Book with confidence and pay only after the job is
            complete.
          </p>

          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
            <Link
              href="/services"
              className={cn(
                buttonVariants({ size: "lg" }),
                "bg-amber-400 text-slate-950 hover:bg-amber-300"
              )}
            >
              Browse Repair Services
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <p className="text-sm text-slate-400">Verified help for everyday problems.</p>
          </div>

          <div className="mt-10 grid max-w-lg gap-4 sm:grid-cols-2">
            <div className="flex items-start gap-3">
              <BadgeCheck className="mt-0.5 size-5 shrink-0 text-teal-300" aria-hidden="true" />
              <div>
                <p className="font-semibold text-white">Trusted technicians</p>
                <p className="mt-1 text-sm text-slate-400">Professionals reviewed before they serve.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-teal-300" aria-hidden="true" />
              <div>
                <p className="font-semibold text-white">Pay after service</p>
                <p className="mt-1 text-sm text-slate-400">Only pay when your repair is completed.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-xl lg:mx-0 lg:justify-self-end">
          <div className="absolute -inset-4 rounded-[2rem] bg-teal-400/20 blur-3xl" aria-hidden="true" />
          <div className="relative overflow-hidden rounded-[2rem] border border-white/15 bg-slate-800 p-3 shadow-2xl">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[1.5rem] sm:aspect-[4/3]">
              <Image
                src={HERO_IMAGE_URL}
                alt="Technician repairing a smartphone with precision tools"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 45vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 rounded-2xl border border-white/15 bg-slate-950/75 p-4 backdrop-blur-sm">
                <p className="text-sm font-semibold text-white">Your repair, handled with care</p>
                <p className="mt-1 text-sm text-slate-300">From broken screens to tired appliances.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
