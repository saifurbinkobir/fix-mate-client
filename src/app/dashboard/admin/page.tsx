"use client";

import { useEffect, useState } from "react";

import { useDashboardUser } from "@/components/dashboard/dashboard-shell";
import { getAdminStats } from "@/lib/admin-api";
import type { AdminStats } from "@/types";

type StatCardProps = { label: string; value: number };

function StatCard({ label, value }: StatCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className="mt-3 text-3xl font-bold text-slate-950">{value}</p>
    </div>
  );
}

export default function AdminDashboard() {
  useDashboardUser();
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
          <p className="text-slate-600">Loading admin stats...</p>
        ) : null}
      </section>
    </main>
  );
}
