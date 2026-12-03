"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { useDashboardUser } from "@/components/dashboard/dashboard-shell";

export default function DashboardPage() {
  const router = useRouter();
  const user = useDashboardUser();

  useEffect(() => {
    if (user.role === "admin") router.replace("/dashboard/admin");
    else if (user.role === "technician") router.replace("/dashboard/technician");
    else router.replace("/dashboard/customer");
  }, [router, user.role]);

  return <div className="min-h-screen bg-slate-50" />;
}
