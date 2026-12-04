"use client";

import { useEffect, useState } from "react";

import ServiceCard from "@/components/services/service-card";
import { getPublicServices } from "@/lib/service-api";
import type { Service } from "@/types";

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function loadServices() {
      try {
        const publicServices = await getPublicServices();
        setServices(publicServices);
      } catch (error) {
        setErrorMessage(
          error instanceof Error ? error.message : "Unable to load services."
        );
      } finally {
        setIsLoading(false);
      }
    }

    loadServices();
  }, []);

  return (
    <main className="min-h-screen bg-slate-50 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal-700">
            Browse services
          </p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl">
            Find the right repair service
          </h1>
          <p className="mt-4 text-base leading-7 text-slate-600">
            Choose from approved services offered by FixMate technicians.
          </p>
        </div>

        {isLoading ? (
          <p className="mt-10 text-slate-600">Loading services...</p>
        ) : null}

        {!isLoading && errorMessage ? (
          <p className="mt-10 rounded-xl bg-red-50 p-5 text-red-700">
            {errorMessage}
          </p>
        ) : null}

        {!isLoading && !errorMessage && services.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <h2 className="text-xl font-semibold text-slate-900">
              No services are available yet
            </h2>
            <p className="mt-2 text-slate-600">
              Please check back soon for approved repair services.
            </p>
          </div>
        ) : null}

        {!isLoading && !errorMessage && services.length > 0 ? (
          <div className="mt-10 grid items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {services.map((service) => (
              <ServiceCard
                key={service._id}
                service={service}
                showServiceArea
              />
            ))}
          </div>
        ) : null}
      </div>
    </main>
  );
}
