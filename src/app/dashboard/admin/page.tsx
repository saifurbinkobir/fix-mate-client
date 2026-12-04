"use client";

import { useEffect, useState } from "react";

import ProfileOverview from "@/components/dashboard/profile-overview";
import ChartCard from "@/components/dashboard/chart-card";
import StatCard from "@/components/dashboard/stat-card";
import { useDashboardUser } from "@/components/dashboard/dashboard-shell";
import { LoadingState } from "@/components/shared/loading-state";
import { getAdminStats } from "@/lib/admin-api";
import type { AdminStats } from "@/types";

export default function AdminDashboard() {
  const user = useDashboardUser();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function loadStats() {
      try {
        setStats(await getAdminStats());
      } catch (error) {
        setErrorMessage(
          error instanceof Error ? error.message : "Unable to load admin stats."
        );
      }
    }

    loadStats();
  }, []);

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
      <section className="space-y-6">
        <div>
          <p className="text-sm font-medium text-teal-700">Admin workspace</p>
          <h1 className="mt-1 text-3xl font-semibold text-slate-900">
            Dashboard Overview
          </h1>
          <p className="mt-2 text-slate-600">
            Monitor users, technicians, and service approvals.
          </p>
        </div>

        <ProfileOverview user={user} />

        {errorMessage ? (
          <p className="rounded-xl bg-red-50 p-4 text-red-700">{errorMessage}</p>
        ) : null}

        {stats ? (
          <div className="grid gap-5 md:grid-cols-3">
            <StatCard label="Total Users" value={stats.totalUsers} />
            <StatCard label="Total Technicians" value={stats.totalTechnicians} />
            <StatCard label="Pending Services" value={stats.pendingServices} />
          </div>
        ) : !errorMessage ? (
          <LoadingState label="Loading admin stats..." />
        ) : null}

        {stats ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            <ChartCard
              title="Users by role"
              description="Who uses FixMate right now."
              data={stats.usersByRole}
              valueLabel="Users"
            />
            <ChartCard
              title="Services by approval"
              description="Approved, pending and rejected repair services."
              data={stats.servicesByApproval}
              valueLabel="Services"
            />
            <ChartCard
              title="Bookings by status"
              description="Every repair request across the platform."
              data={stats.bookingsByStatus}
              valueLabel="Bookings"
            />
          </div>
        ) : null}
      </section>
    </main>
  );
}
