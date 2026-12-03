import type { ReactNode } from "react";
import { Suspense } from "react";

import RoleGuard from "@/components/dashboard/role-guard";

export default function TechnicianLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50" />}>
      <RoleGuard role="technician">{children}</RoleGuard>
    </Suspense>
  );
}
