"use client";

import MyServicesTable from "@/components/dashboard/technician/my-services-table";
import { useDashboardUser } from "@/components/dashboard/dashboard-shell";

export default function TechnicianMyServicesPage() {
  const user = useDashboardUser();

  return (
    <section className="space-y-6 p-10 sm:px-1 lg:px-8">
      <div>
        <p className="text-sm font-medium text-teal-700">Technician workspace</p>
        <h1 className="mt-1 text-3xl font-semibold text-slate-900">My Services</h1>
        <p className="mt-2 text-slate-600">
          Manage the repair services created by your account.
        </p>
      </div>

      <MyServicesTable technicianEmail={user.email} />
    </section>
  );
}
