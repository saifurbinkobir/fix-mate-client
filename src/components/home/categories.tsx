import Link from "next/link";
import { ArrowUpRight, CircuitBoard, Fan, Laptop, Refrigerator, Smartphone, Tv, WashingMachine, Zap } from "lucide-react";

const categories = [
  { name: "Smartphone", icon: Smartphone },
  { name: "Laptop & PC", icon: Laptop },
  { name: "AC", icon: Fan },
  { name: "Refrigerator", icon: Refrigerator },
  { name: "TV", icon: Tv },
  { name: "Washing Machine", icon: WashingMachine },
  { name: "Electrical", icon: Zap },
];

export default function Categories() {
  return (
    <section className="bg-slate-50 py-20 sm:py-24" aria-labelledby="categories-heading">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal-700">Find your fix</p>
            <h2 id="categories-heading" className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">What needs attention?</h2>
            <p className="mt-4 text-base leading-7 text-slate-600">From a cracked screen to a noisy appliance, find a specialist for the job.</p>
          </div>
          <CircuitBoard className="hidden size-12 text-teal-200 sm:block" aria-hidden="true" />
        </div>
        <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-7">
          {categories.map((category) => {
            const Icon = category.icon;
            return (
              <Link key={category.name} href={`/services?category=${encodeURIComponent(category.name)}`} className="group rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-all hover:-translate-y-1 hover:border-teal-200 hover:shadow-md sm:p-5">
                <span className="flex size-11 items-center justify-center rounded-xl bg-teal-50 text-teal-800 transition-colors group-hover:bg-teal-800 group-hover:text-white">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <span className="mt-4 block text-sm font-semibold leading-5 text-slate-900">{category.name}</span>
                <ArrowUpRight className="mt-4 size-4 text-slate-400 transition-colors group-hover:text-teal-700" aria-hidden="true" />
              </Link>
            );
          })}
        </div>
        <div className="mt-16 grid gap-8 rounded-3xl bg-teal-900 p-8 text-white sm:p-10 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal-200">Why FixMate</p>
            <h2 className="mt-3 text-2xl font-bold sm:text-3xl">A better way to get everyday problems solved.</h2>
            <p className="mt-4 max-w-2xl leading-7 text-teal-100">Clear pricing, verified professionals, and payment protection give you confidence before the work starts.</p>
          </div>
          <div className="grid grid-cols-3 gap-5 border-t border-teal-700 pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
            <div><p className="text-2xl font-bold">4.9/5</p><p className="mt-1 text-xs text-teal-200">Average care</p></div>
            <div><p className="text-2xl font-bold">100%</p><p className="mt-1 text-xs text-teal-200">Verified pros</p></div>
            <div><p className="text-2xl font-bold">24/7</p><p className="mt-1 text-xs text-teal-200">Request anytime</p></div>
          </div>
        </div>
      </div>
    </section>
  );
}
