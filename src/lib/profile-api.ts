import type { ApiResponse } from "@/types";

export type UpdateProfileInput = {
  email: string;
  name: string;
  phone: string;
  area: string;
  bio: string;
  image: string;
};

export type UserProfile = Omit<UpdateProfileInput, "email"> & {
  email: string;
  role: string;
};

async function readProfileResponse<T>(response: Response) {
  const result = (await response.json()) as ApiResponse<T>;
  if (!response.ok || !result.success) {
    throw new Error(result.message || "The profile request failed.");
  }
  return result.data;
}

export async function updateProfile(input: UpdateProfileInput) {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!apiUrl) throw new Error("NEXT_PUBLIC_API_URL is not configured.");

  const response = await fetch(`${apiUrl}/api/users/profile`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const profile = await readProfileResponse<UserProfile>(response);
  if (!profile) throw new Error("The updated profile was not returned.");
  return profile;
}

export async function uploadProfileImage(image: File) {
  const uploadData = new FormData();
  uploadData.append("image", image);

  const response = await fetch("/api/upload", {
    method: "POST",
    body: uploadData,
  });
  const result = await readProfileResponse<{ url: string; displayUrl: string }>(response);
  if (!result?.url) throw new Error("The uploaded image URL was not returned.");
  return result.url;
}
