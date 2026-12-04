"use client";

import { useEffect, useState } from "react";

import ProfileOverview from "@/components/dashboard/profile-overview";
import ChartCard from "@/components/dashboard/chart-card";
import StatCard from "@/components/dashboard/stat-card";
import { useDashboardUser } from "@/components/dashboard/dashboard-shell";
import { LoadingState } from "@/components/shared/loading-state";
import { getCustomerBookings } from "@/lib/booking-api";
import { buildBookingsByStatus } from "@/lib/chart-data";
import type { Booking } from "@/types";

type CustomerStats = {
  totalRequests: number;
  activeJobs: number;
  completedJobs: number;
};

export default function CustomerDashboardPage() {
  const user = useDashboardUser();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [stats, setStats] = useState<CustomerStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      try {
        const customerBookings: Booking[] = await getCustomerBookings();

        // The same list feeds both the stat cards and the chart.
        setBookings(customerBookings);
        setStats({
          totalRequests: customerBookings.length,
          activeJobs: customerBookings.filter((booking) =>
            ["requested", "accepted", "in-progress"].includes(booking.status)
          ).length,
          completedJobs: customerBookings.filter((booking) => booking.status === "completed").length,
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
          <p className="text-sm font-medium text-teal-700">Customer workspace</p>
          <h1 className="mt-1 text-3xl font-semibold text-slate-950">Dashboard Overview</h1>
          <p className="mt-2 text-slate-600">Track your repair requests and completed jobs.</p>
        </header>

        <ProfileOverview user={user} />

        {errorMessage ? <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-700">{errorMessage}</p> : null}
        {isLoading ? <LoadingState label="Loading dashboard stats..." /> : null}
        {stats ? (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard label="Total Requests" value={stats.totalRequests} />
            <StatCard label="Active Jobs" value={stats.activeJobs} />
            <StatCard label="Completed Jobs" value={stats.completedJobs} />
          </div>
        ) : null}

        {stats ? (
          <div className="grid gap-5 xl:grid-cols-2">
            <ChartCard
              title="Bookings by status"
              description="Where each of your repair requests stands right now."
              data={buildBookingsByStatus(bookings)}
              valueLabel="Bookings"
            />
          </div>
        ) : null}
      </section>
    </main>
  );
}
