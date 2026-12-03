import type { ApiResponse, Service } from "@/types";

export type CreateServiceInput = Omit<
  Service,
  | "_id"
  | "technicianName"
  | "technicianEmail"
  | "approvalStatus"
  | "isAvailable"
  | "createdAt"
>;

export async function createService(input: CreateServiceInput) {
  const response = await fetch("/api/services", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const result = (await response.json()) as ApiResponse<Service>;
  if (!response.ok || !result.success || !result.data) {
    throw new Error(result.message || "Unable to create service.");
  }
  return result.data;
}
