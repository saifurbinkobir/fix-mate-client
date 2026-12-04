import { authFetch, getApiUrl } from "@/lib/auth-fetch";
import type { ApiResponse } from "@/types";

export type UpdateProfileInput = {
  name: string;
  phone: string;
  area: string;
  bio: string;
  image: string;
};

export type UserProfile = {
  name: string;
  email: string;
  role: string;
  phone: string;
  area: string;
  bio: string;
  image: string;
};

async function readProfileResponse<T>(response: Response) {
  const result = (await response.json()) as ApiResponse<T>;
  if (!response.ok || !result.success) {
    throw new Error(result.message || "The profile request failed.");
  }
  return result.data;
}

// The email comes from the JWT on the server.
export async function updateProfile(input: UpdateProfileInput) {
  const response = await authFetch(`${getApiUrl()}/api/users/profile`, {
    method: "PATCH",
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
