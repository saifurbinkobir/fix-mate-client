import Link from "next/link";
import { Suspense } from "react";
import { SearchX } from "lucide-react";

import ServiceCard from "@/components/services/service-card";
import ServiceFilters from "@/components/services/service-filters";
import ServiceGridSkeleton from "@/components/services/service-grid-skeleton";
import { getPublicServices } from "@/lib/service-api";
import type { Service } from "@/types";

type ServicesSearchParams = Record<string, string | string[] | undefined>;

type ServicesPageProps = {
  searchParams: Promise<ServicesSearchParams>;
};

// searchParams values can be a single string or an array, so pick the first.
function readParam(value: string | string[] | undefined) {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

async function ServicesResults({
  searchParams,
}: {
  searchParams: Promise<ServicesSearchParams>;
}) {
  const params = await searchParams;

  const filters = {
    search: readParam(params.search),
    category: readParam(params.category),
    serviceMode: readParam(params.serviceMode ?? params.mode),
    sort: readParam(params.sort),
  };

  let services: Service[] = [];
  let errorMessage = "";

  try {
    // The server does the searching, filtering and sorting inside MongoDB.
    services = await getPublicServices(filters);
  } catch (error) {
    errorMessage =
      error instanceof Error ? error.message : "Unable to load services.";
  }

  const hasActiveFilters = Boolean(
    filters.search || filters.category || filters.serviceMode || filters.sort
  );

  return (
    <div>
      <ServiceFilters {...filters} />

      {errorMessage ? (
        <div className="mt-8 rounded-xl bg-red-50 p-5 text-red-700" role="alert">
          <p>{errorMessage}</p>
          <Link href="/services" className="mt-2 inline-block font-semibold underline">
            Try again
          </Link>
        </div>
      ) : null}

      {!errorMessage && services.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <SearchX className="mx-auto size-10 text-slate-400" aria-hidden="true" />
          <h2 className="mt-4 text-xl font-semibold text-slate-900">
            {hasActiveFilters
              ? "No services match your filters"
              : "No services are available yet"}
          </h2>
          <p className="mt-2 text-slate-600">
            {hasActiveFilters
              ? "Try a different search term, category or service mode."
              : "Please check back soon for approved repair services."}
          </p>
          <Link
            href={hasActiveFilters ? "/services" : "/"}
            className="mt-5 inline-flex font-semibold text-teal-800 hover:underline"
          >
            {hasActiveFilters ? "Clear filters" : "Back to home"}
          </Link>
        </div>
      ) : null}

      {!errorMessage && services.length > 0 ? (
        <>
          <p className="mt-6 text-sm text-slate-600">
            {services.length} service{services.length === 1 ? "" : "s"} found
          </p>

          <div className="mt-4 grid items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {services.map((service) => (
              <ServiceCard
                key={service._id}
                service={service}
                showServiceArea
              />
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}

export default function ServicesPage({ searchParams }: ServicesPageProps) {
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

        <Suspense fallback={<ServiceGridSkeleton />}>
          <ServicesResults searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}
