import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Clock3, MapPin, Wrench } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { HERO_IMAGE_URL } from "@/lib/constants";
import { cn } from "@/lib/utils";

type FeaturedService = {
  title: string;
  category: string;
  duration: string;
  area: string;
  price: string;
  technician: string;
  imageAlt: string;
};

const featuredServices: FeaturedService[] = [
  {
    title: "Phone Screen Repair",
    category: "Smartphone",
    duration: "1–2 hours",
    area: "Dhaka city",
    price: "$35",
    technician: "Arif Hossain",
    imageAlt: "Technician repairing a smartphone",
  },
  {
    title: "Laptop Performance Tune-up",
    category: "Laptop & PC",
    duration: "2–3 hours",
    area: "Mirpur and nearby",
    price: "$45",
    technician: "Nusrat Jahan",
    imageAlt: "Laptop open on a repair desk",
  },
  {
    title: "Air Conditioner Service",
    category: "AC",
    duration: "2–4 hours",
    area: "Home visit",
    price: "$30",
    technician: "Rafiq Ahmed",
    imageAlt: "Technician servicing a home appliance",
  },
  {
    title: "Refrigerator Cooling Repair",
    category: "Refrigerator",
    duration: "2–3 hours",
    area: "Dhaka city",
    price: "$40",
    technician: "Sabbir Khan",
    imageAlt: "Technician repairing a refrigerator",
  },
  {
    title: "Smart TV Troubleshooting",
    category: "TV",
    duration: "1–2 hours",
    area: "Home visit",
    price: "$25",
    technician: "Mariam Akter",
    imageAlt: "Technician troubleshooting a television",
  },
  {
    title: "Washing Machine Repair",
    category: "Washing Machine",
    duration: "2–4 hours",
    area: "Mirpur and nearby",
    price: "$38",
    technician: "Tanvir Rahman",
    imageAlt: "Technician repairing a washing machine",
  },
];

export default function FeaturedServices() {
  return (
    <section className="bg-white py-20 sm:py-24" aria-labelledby="featured-heading">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal-700">
              Popular right now
            </p>
            <h2 id="featured-heading" className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
              Start with a service you can trust
            </h2>
            <p className="mt-4 text-base leading-7 text-slate-600">
              Browse practical repairs from verified technicians, with clear starting prices before you book.
            </p>
          </div>
          <Link href="/services" className={cn(buttonVariants({ variant: "outline" }), "shrink-0")}> 
            View all services
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-10 grid items-stretch gap-6 md:grid-cols-2 lg:grid-cols-3">
          {featuredServices.map((service) => (
            <article key={service.title} className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-lg">
              <div className="relative aspect-[4/3] overflow-hidden bg-slate-200">
                <Image src={HERO_IMAGE_URL} alt={service.imageAlt} fill sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover transition-transform duration-500 hover:scale-105" />
                <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-teal-800 backdrop-blur-sm">
                  {service.category}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-xl font-semibold text-slate-950">{service.title}</h3>
                  <Wrench className="mt-1 size-5 shrink-0 text-amber-500" aria-hidden="true" />
                </div>
                <p className="mt-2 text-sm text-slate-500">by {service.technician}</p>
                <div className="mt-5 grid gap-2 text-sm text-slate-600">
                  <span className="flex items-center gap-2"><Clock3 className="size-4 text-teal-700" aria-hidden="true" /> {service.duration}</span>
                  <span className="flex items-center gap-2"><MapPin className="size-4 text-teal-700" aria-hidden="true" /> {service.area}</span>
                </div>
                <div className="mt-auto flex items-end justify-between gap-4 border-t border-slate-100 pt-5">
                  <p className="text-sm text-slate-500">Starting at <span className="block text-2xl font-bold text-slate-950">{service.price}</span></p>
                  <Link href="/services" className={cn(buttonVariants({ size: "sm" }), "bg-teal-800 hover:bg-teal-700")}>View details</Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
