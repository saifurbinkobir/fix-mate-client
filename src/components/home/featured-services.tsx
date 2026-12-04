"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useState } from "react";

import ServiceCard from "@/components/services/service-card";
import { LoadingState } from "@/components/shared/loading-state";
import { buttonVariants } from "@/components/ui/button";
import { getPublicServices } from "@/lib/service-api";
import { cn } from "@/lib/utils";
import type { Service } from "@/types";

export default function FeaturedServices() {
  const [services, setServices] = useState<Service[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function loadFeaturedServices() {
      try {
        const publicServices = await getPublicServices({
          sort: "newest",
          limit: 6,
        });
        setServices(publicServices);
      } catch (error) {
        setErrorMessage(
          error instanceof Error ? error.message : "Unable to load services."
        );
      } finally {
        setIsLoading(false);
      }
    }

    loadFeaturedServices();
  }, []);

  return (
    <section
      className="bg-white py-20 sm:py-24"
      aria-labelledby="featured-heading"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal-700">
              Popular right now
            </p>
            <h2
              id="featured-heading"
              className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl"
            >
              Start with a service you can trust
            </h2>
            <p className="mt-4 text-base leading-7 text-slate-600">
              Browse practical repairs from verified technicians, with clear
              starting prices before you book.
            </p>
          </div>

          <Link
            href="/services"
            className={cn(buttonVariants({ variant: "outline" }), "shrink-0")}
          >
            View all services
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        {isLoading ? (
          <div className="mt-10">
            <LoadingState label="Loading featured services..." />
          </div>
        ) : null}

        {!isLoading && errorMessage ? (
          <p className="mt-10 rounded-xl bg-red-50 p-5 text-red-700">
            {errorMessage}
          </p>
        ) : null}

        {!isLoading && !errorMessage && services.length === 0 ? (
          <p className="mt-10 rounded-xl border border-dashed border-slate-300 p-8 text-center text-slate-600">
            No approved services are available right now.
          </p>
        ) : null}

        {!isLoading && !errorMessage && services.length > 0 ? (
          <div className="mt-10 grid items-stretch gap-6 md:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <ServiceCard key={service._id} service={service} />
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
