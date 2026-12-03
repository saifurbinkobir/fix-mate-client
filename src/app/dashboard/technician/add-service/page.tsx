"use client";

import { useDashboardUser } from "@/components/dashboard/dashboard-shell";
import ServiceForm from "@/components/dashboard/technician/service-form";

export default function AddServicePage() {
  const user = useDashboardUser();

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8">
          
          <h1 className="mt-5 text-3xl font-bold text-slate-950">
            Add a service
          </h1>
          <p className="mt-2 text-slate-600">
            Create a repair service for customers. It will be visible after admin approval.
          </p>
        </div>
        <ServiceForm
          technicianName={user.name}
          technicianEmail={user.email}
        />
      </div>
    </main>
  );
}
