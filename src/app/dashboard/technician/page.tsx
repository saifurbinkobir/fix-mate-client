"use client";

import { useEffect, useState } from "react";

import ProfileOverview from "@/components/dashboard/profile-overview";
import ChartCard from "@/components/dashboard/chart-card";
import StatCard from "@/components/dashboard/stat-card";
import { useDashboardUser } from "@/components/dashboard/dashboard-shell";
import { LoadingState } from "@/components/shared/loading-state";
import { getTechnicianBookings } from "@/lib/booking-api";
import { buildBookingsByStatus } from "@/lib/chart-data";
import { getTechnicianServices } from "@/lib/service-api";
import type { Booking, Service } from "@/types";

type TechnicianStats = {
  totalServices: number;
  approvedServices: number;
  pendingRequests: number;
};

export default function TechnicianDashboardPage() {
  const user = useDashboardUser();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [stats, setStats] = useState<TechnicianStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      try {
        const [services, technicianBookings]: [Service[], Booking[]] = await Promise.all([
          getTechnicianServices(),
          getTechnicianBookings(),
        ]);

        // Keep the booking list so the chart can count it by status.
        setBookings(technicianBookings);
        setStats({
          totalServices: services.length,
          approvedServices: services.filter((service) => service.approvalStatus === "approved").length,
          pendingRequests: technicianBookings.filter((booking) => booking.status === "requested").length,
        });
      } catch (error) {
        setErrorMessage(error instanceof Error ? error.message : "Unable to load dashboard stats.");
      } finally {
        setIsLoading(false);
      }
    }

    loadDashboard();
  }, []);

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
      <section className="space-y-6">
        <header>
          <p className="text-sm font-medium text-teal-700">Technician workspace</p>
          <h1 className="mt-1 text-3xl font-semibold text-slate-950">Dashboard Overview</h1>
          <p className="mt-2 text-slate-600">A quick view of your repair services and customer requests.</p>
        </header>

        <ProfileOverview user={user} />

        {errorMessage ? <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-700">{errorMessage}</p> : null}
        {isLoading ? <LoadingState label="Loading dashboard stats..." /> : null}
        {stats ? (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard label="Total Services" value={stats.totalServices} />
            <StatCard label="Approved Services" value={stats.approvedServices} />
            <StatCard label="Pending Requests" value={stats.pendingRequests} />
          </div>
        ) : null}

        {stats ? (
          <div className="grid gap-5 xl:grid-cols-2">
            <ChartCard
              title="Jobs by status"
              description="How your customer repair jobs are progressing."
              data={buildBookingsByStatus(bookings)}
              valueLabel="Jobs"
            />
          </div>
        ) : null}
      </section>
    </main>
  );
}
