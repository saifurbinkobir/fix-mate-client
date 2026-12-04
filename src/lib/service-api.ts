import type { ApiResponse, Service, ServiceDetails } from "@/types";

export type CreateServiceInput = Omit<
  Service,
  | "_id"
  | "approvalStatus"
  | "isAvailable"
  | "createdAt"
>;

export type UpdateServiceInput = Omit<
  Service,
  | "_id"
  | "technicianName"
  | "technicianEmail"
  | "approvalStatus"
  | "isAvailable"
  | "createdAt"
>;

function getApiUrl() {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;

  if (!apiUrl) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured.");
  }

  return apiUrl;
}

async function readResponse<T>(response: Response) {
  const result = (await response.json()) as ApiResponse<T>;

  if (!response.ok || !result.success) {
    throw new Error(result.message || "The service request failed.");
  }

  return result.data;
}

export async function createService(input: CreateServiceInput) {
  const response = await fetch(`${getApiUrl()}/api/services`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  return readResponse<Service>(response);
}

export async function getTechnicianServices(technicianEmail: string) {
  const query = encodeURIComponent(technicianEmail);
  const response = await fetch(
    `${getApiUrl()}/api/services?technicianEmail=${query}`
  );

  return (await readResponse<Service[]>(response)) ?? [];
}

export type PublicServiceFilters = {
  search?: string;
  category?: string;
  serviceMode?: string;
  sort?: string;
  limit?: number;
};

function buildServiceQuery(filters: PublicServiceFilters) {
  const params = new URLSearchParams();

  if (filters.search?.trim()) params.set("search", filters.search.trim());
  if (filters.category) params.set("category", filters.category);
  if (filters.serviceMode) params.set("serviceMode", filters.serviceMode);
  if (filters.sort) params.set("sort", filters.sort);
  if (filters.limit) params.set("limit", String(filters.limit));

  return params.toString();
}

export async function getPublicServices(filters: PublicServiceFilters = {}) {
  const query = buildServiceQuery(filters);
  const response = await fetch(
    `${getApiUrl()}/api/services${query ? `?${query}` : ""}`,
    { cache: "no-store" }
  );

  // The API already returns only approved, available and matching services,
  // so the client must not filter or sort the list again.
  return (await readResponse<Service[]>(response)) ?? [];
}

export async function getServiceById(serviceId: string) {
  const response = await fetch(`${getApiUrl()}/api/services/${serviceId}`, {
    cache: "no-store",
  });

  if (response.status === 404) {
    return null;
  }

  return readResponse<ServiceDetails>(response);
}

export async function updateService(
  serviceId: string,
  technicianEmail: string,
  input: UpdateServiceInput
) {
  const response = await fetch(`${getApiUrl()}/api/services/${serviceId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...input, technicianEmail }),
  });

  const service = await readResponse<Service>(response);

  if (!service) {
    throw new Error("The updated service was not returned.");
  }

  return service;
}

export async function updateServiceAvailability(
  serviceId: string,
  technicianEmail: string,
  isAvailable: boolean
) {
  const response = await fetch(`${getApiUrl()}/api/services/${serviceId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ technicianEmail, isAvailable }),
  });

  const service = await readResponse<Service>(response);

  if (!service) {
    throw new Error("The updated service was not returned.");
  }

  return service;
}

export async function deleteService(
  serviceId: string,
  technicianEmail: string
) {
  const response = await fetch(`${getApiUrl()}/api/services/${serviceId}`, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ technicianEmail }),
  });

  await readResponse<null>(response);
}
