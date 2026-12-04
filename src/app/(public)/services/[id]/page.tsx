import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import RequestRepairDialog from "@/components/services/request-repair-dialog";
import { getServiceById } from "@/lib/service-api";

type ServiceDetailsPageProps = {
  params: Promise<{ id: string }>;
};

function DetailsFallback() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl animate-pulse rounded-2xl bg-white p-8 shadow-sm">
        <div className="h-8 w-2/3 rounded bg-slate-200" />
        <div className="mt-6 h-80 rounded-xl bg-slate-200" />
      </div>
    </main>
  );
}

async function ServiceDetails({ params }: ServiceDetailsPageProps) {
  const { id } = await params;
  const service = await getServiceById(id);

  if (!service || service.approvalStatus !== "approved" || !service.isAvailable) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
            <div className="relative aspect-4/3 min-h-80">
              <Image
                src={service.image}
                alt={service.title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 60vw"
                className="object-cover"
              />
            </div>
          </div>

          <div className="flex flex-col rounded-2xl bg-white p-6 shadow-sm sm:p-8">
            <span className="w-fit rounded-full bg-teal-50 px-3 py-1 text-sm font-semibold text-teal-800">
              {service.category}
            </span>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
              {service.title}
            </h1>
            <p className="mt-4 leading-7 text-slate-600">{service.description}</p>

            <div className="mt-8 grid gap-4 border-y border-slate-100 py-6 sm:grid-cols-2">
              <div>
                <p className="text-sm text-slate-500">Starting price</p>
                <p className="mt-1 text-2xl font-bold text-slate-950">
                  ${service.basePrice.toFixed(2)}
                </p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Estimated duration</p>
                <p className="mt-1 font-semibold text-slate-900">
                  {service.estimatedDuration}
                </p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Service mode</p>
                <p className="mt-1 font-semibold text-slate-900">
                  {service.serviceMode}
                </p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Service area</p>
                <p className="mt-1 font-semibold text-slate-900">
                  {service.serviceArea}
                </p>
              </div>
            </div>

            <div className="mt-auto pt-6">
              <p className="text-sm font-semibold uppercase tracking-wide text-teal-700">
                Technician
              </p>
              <div className="mt-4 flex items-start gap-4">
                <div className="relative size-14 shrink-0 overflow-hidden rounded-full bg-slate-100">
                  {service.technician.image ? (
                    <Image
                      src={service.technician.image}
                      alt={service.technician.name}
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  ) : (
                    <span className="flex size-full items-center justify-center text-xl font-semibold text-teal-800">
                      {service.technician.name.charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
                <div>
                  <h2 className="font-semibold text-slate-950">
                    {service.technician.name}
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    {service.technicianEmail}
                  </p>
                  <p className="mt-2 text-sm text-slate-500">
                    {service.technician.area || "Area not provided"}
                  </p>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    {service.technician.bio || "No technician bio available."}
                  </p>
                </div>
              </div>
            </div>
            <RequestRepairDialog service={service} />
          </div>
        </div>
      </div>
    </main>
  );
}

export default function ServiceDetailsPage({ params }: ServiceDetailsPageProps) {
  return (
    <Suspense fallback={<DetailsFallback />}>
      <ServiceDetails params={params} />
    </Suspense>
  );
}
