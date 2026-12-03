import type { ReactNode } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";

type Role = "admin" | "technician" | "customer";
type RoleGuardProps = { role: Role; children: ReactNode };

function dashboardForRole(role?: string) {
  if (role === "admin") return "/dashboard/admin";
  if (role === "technician") return "/dashboard/technician";
  return "/dashboard/customer";
}

export default async function RoleGuard({ role, children }: RoleGuardProps) {
  const session = await auth.api.getSession({ headers: await headers() });
  const user = session?.user as { role?: string } | undefined;

  if (!user) {
    redirect("/sign-in?redirect=/dashboard");
  }

  if (user.role !== role) {
    redirect(dashboardForRole(user.role));
  }

  return children;
}
