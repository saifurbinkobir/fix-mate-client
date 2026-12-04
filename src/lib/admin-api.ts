import { authFetch, getApiUrl } from "@/lib/auth-fetch";
import type {
  AdminPaymentsSummary,
  AdminStats,
  AdminUser,
  ApiResponse,
  Service,
} from "@/types";

async function readAdminResponse<T>(response: Response) {
  const result = (await response.json()) as ApiResponse<T>;

  if (!response.ok || !result.success) {
    throw new Error(result.message || "The admin request failed.");
  }

  return result.data;
}

// Every admin call sends the JWT; the server checks the admin role.
export async function getAdminStats() {
  const response = await authFetch(`${getApiUrl()}/api/admin/stats`, {
    cache: "no-store",
  });
  const stats = await readAdminResponse<AdminStats>(response);

  if (!stats) throw new Error("Admin stats were not returned.");
  return stats;
}

export async function getAdminUsers() {
  const response = await authFetch(`${getApiUrl()}/api/admin/users`, {
    cache: "no-store",
  });
  return (await readAdminResponse<AdminUser[]>(response)) ?? [];
}

// Every payment in the database plus the total revenue, for the admin table.
export async function getAdminPayments() {
  const response = await authFetch(`${getApiUrl()}/api/admin/payments`, {
    cache: "no-store",
  });

  const summary = await readAdminResponse<AdminPaymentsSummary>(response);
  if (!summary) throw new Error("Admin payments were not returned.");
  return summary;
}

// The admin's own email comes from the token, so it is not sent from here.
export async function updateUserRole(userId: string, role: AdminUser["role"]) {
  const response = await authFetch(
    `${getApiUrl()}/api/admin/users/${userId}/role`,
    {
      method: "PATCH",
      body: JSON.stringify({ role }),
    }
  );

  const user = await readAdminResponse<AdminUser>(response);
  if (!user) throw new Error("Updated user was not returned.");
  return user;
}

export async function getAdminServices(approvalStatus?: string) {
  const query = approvalStatus
    ? `?approvalStatus=${encodeURIComponent(approvalStatus)}`
    : "";
  const response = await authFetch(`${getApiUrl()}/api/admin/services${query}`, {
    cache: "no-store",
  });
  return (await readAdminResponse<Service[]>(response)) ?? [];
}

export async function updateServiceApproval(
  serviceId: string,
  approvalStatus: "approved" | "rejected"
) {
  const response = await authFetch(
    `${getApiUrl()}/api/admin/services/${serviceId}/approval`,
    {
      method: "PATCH",
      body: JSON.stringify({ approvalStatus }),
    }
  );

  const service = await readAdminResponse<Service>(response);
  if (!service) throw new Error("Updated service was not returned.");
  return service;
}
