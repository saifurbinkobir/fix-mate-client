import type { AdminStats, AdminUser, ApiResponse, Service } from "@/types";

function getApiUrl() {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;

  if (!apiUrl) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured.");
  }

  return apiUrl;
}

async function readAdminResponse<T>(response: Response) {
  const result = (await response.json()) as ApiResponse<T>;

  if (!response.ok || !result.success) {
    throw new Error(result.message || "The admin request failed.");
  }

  return result.data;
}

export async function getAdminStats() {
  const response = await fetch(`${getApiUrl()}/api/admin/stats`);
  const stats = await readAdminResponse<AdminStats>(response);

  if (!stats) throw new Error("Admin stats were not returned.");
  return stats;
}

export async function getAdminUsers() {
  const response = await fetch(`${getApiUrl()}/api/admin/users`);
  return (await readAdminResponse<AdminUser[]>(response)) ?? [];
}

export async function updateUserRole(
  userId: string,
  role: AdminUser["role"],
  adminEmail: string
) {
  const response = await fetch(`${getApiUrl()}/api/admin/users/${userId}/role`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ role, adminEmail }),
  });

  const user = await readAdminResponse<AdminUser>(response);
  if (!user) throw new Error("Updated user was not returned.");
  return user;
}

export async function getAdminServices(approvalStatus?: string) {
  const query = approvalStatus
    ? `?approvalStatus=${encodeURIComponent(approvalStatus)}`
    : "";
  const response = await fetch(`${getApiUrl()}/api/admin/services${query}`);
  return (await readAdminResponse<Service[]>(response)) ?? [];
}

export async function updateServiceApproval(
  serviceId: string,
  approvalStatus: "approved" | "rejected"
) {
  const response = await fetch(
    `${getApiUrl()}/api/admin/services/${serviceId}/approval`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ approvalStatus }),
    }
  );

  const service = await readAdminResponse<Service>(response);
  if (!service) throw new Error("Updated service was not returned.");
  return service;
}
