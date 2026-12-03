import Link from "next/link";
import { ArrowRight, ClipboardList, CreditCard, Search, Wrench } from "lucide-react";

const steps = [
  { number: "01", title: "Find a service", text: "Choose the repair that matches your device or appliance.", icon: Search },
  { number: "02", title: "Send a request", text: "Tell us what went wrong and choose a convenient time.", icon: ClipboardList },
  { number: "03", title: "Get it fixed", text: "A verified technician handles the job with care.", icon: Wrench },
  { number: "04", title: "Pay after completion", text: "Pay securely only when your repair is complete.", icon: CreditCard },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-slate-950 py-20 text-white sm:py-24" aria-labelledby="how-it-works-heading">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-amber-300">Simple from start to finish</p>
          <h2 id="how-it-works-heading" className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Repairs without the runaround</h2>
          <p className="mt-4 text-base leading-7 text-slate-300">FixMate keeps the whole repair journey clear, so you always know what happens next.</p>
        </div>
        <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div key={step.number} className="relative border-t border-slate-700 pt-6">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-amber-300">{step.number}</span>
                  <Icon className="size-6 text-teal-300" aria-hidden="true" />
                </div>
                <h3 className="mt-6 text-xl font-semibold">{step.title}</h3>
                <p className="mt-3 text-sm leading-6 text-slate-400">{step.text}</p>
              </div>
            );
          })}
        </div>
        <Link href="/services" className="mt-12 inline-flex items-center gap-2 font-semibold text-amber-300 transition-colors hover:text-amber-200">
          Explore available services <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
