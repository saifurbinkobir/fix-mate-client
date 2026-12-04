import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";

// Payment pages are customer-only. This helper runs on the server before the
// page renders, so a technician or admin can never open another role's page.
export async function requireCustomer(redirectPath: string) {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) {
    redirect(`/sign-in?redirect=${encodeURIComponent(redirectPath)}`);
  }

  const role = (session.user as { role?: string }).role;

  if (role === "admin") {
    redirect("/dashboard/admin");
  }

  if (role === "technician") {
    redirect("/dashboard/technician");
  }

  if (role !== "customer") {
    redirect("/dashboard/customer");
  }
}
