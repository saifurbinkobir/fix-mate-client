import Image from "next/image";
import Link from "next/link";
import { MapPin, Wrench } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Service } from "@/types";

type ServiceCardProps = {
  service: Service;
  showServiceArea?: boolean;
};

export default function ServiceCard({
  service,
  showServiceArea = false,
}: ServiceCardProps) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-lg">
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-200">
        <Image
          src={service.image}
          alt={service.title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 hover:scale-105"
        />
        <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-teal-800 backdrop-blur-sm">
          {service.category}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-xl font-semibold text-slate-950">
            {service.title}
          </h3>
          <Wrench
            className="mt-1 size-5 shrink-0 text-amber-500"
            aria-hidden="true"
          />
        </div>
        <p className="mt-2 text-sm text-slate-500">
          by {service.technicianName}
        </p>

        <div className="mt-5 grid gap-2 text-sm text-slate-600">
          <span>{service.serviceMode}</span>
          {showServiceArea ? (
            <span className="flex items-center gap-2">
              <MapPin className="size-4 text-teal-700" aria-hidden="true" />
              {service.serviceArea}
            </span>
          ) : null}
        </div>

        <div className="mt-auto flex items-end justify-between gap-4 border-t border-slate-100 pt-5">
          <p className="text-sm text-slate-500">
            Starting at
            <span className="block text-2xl font-bold text-slate-950">
              ${service.basePrice.toFixed(2)}
            </span>
          </p>
          <Link
            href={`/services/${service._id}`}
            className={cn(
              buttonVariants({ size: "sm" }),
              "bg-teal-800 hover:bg-teal-700"
            )}
          >
            View Details
          </Link>
        </div>
      </div>
    </article>
  );
}
