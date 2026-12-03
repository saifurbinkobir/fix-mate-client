import type { ReactNode } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import DashboardShell, { type DashboardUser } from "@/components/dashboard/dashboard-shell";
import { auth } from "@/lib/auth";

type DashboardLayoutProps = { children: ReactNode };

async function ProtectedDashboard({ children }: DashboardLayoutProps) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/sign-in?redirect=/dashboard");

  const user = session.user as DashboardUser;
  return <DashboardShell user={user}>{children}</DashboardShell>;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50" />}>
      <ProtectedDashboard>{children}</ProtectedDashboard>
    </Suspense>
  );
}
