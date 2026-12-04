"use client";

import Link from "next/link";

import { useDashboardUser } from "@/components/dashboard/dashboard-shell";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function TechnicianDashboardPage() {
  const user = useDashboardUser();
  const hasMissingProfileDetails =
    !user.phone?.trim() ||
    !user.area?.trim() ||
    !user.bio?.trim() ||
    !user.image?.trim();

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="space-y-6">
        <header>
          <p className="text-sm font-medium text-teal-700">Technician workspace</p>
          <h1 className="mt-1 text-3xl font-semibold text-slate-950">Dashboard Overview</h1>
        </header>

        {hasMissingProfileDetails ? (
          <section className="flex flex-col gap-4 rounded-xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm leading-6 text-amber-950">
              Your profile has some missing details like phone, area, bio, or profile photo. Please update your details.
            </p>
            <Link
              href="/dashboard/profile"
              className={cn(buttonVariants(), "shrink-0 bg-teal-800 hover:bg-teal-700")}
            >
              Update Profile
            </Link>
          </section>
        ) : null}
      </div>
    </main>
  );
}
