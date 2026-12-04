import { authClient } from "@/lib/auth-client";

// The JWT is kept in memory only. It is fetched again after a reload or when it
// is about to expire, because the BetterAuth session cookie is still valid.
type CachedToken = {
  token: string;
  expiresAt: number;
};

let cachedToken: CachedToken | null = null;

// Read the "exp" claim so we know when the token stops working.
function readExpiryTime(token: string) {
  const payloadPart = token.split(".")[1];
  if (!payloadPart) return Date.now() + 5 * 60 * 1000;

  try {
    const base64 = payloadPart.replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(base64)) as { exp?: number };
    if (typeof payload.exp === "number") return payload.exp * 1000;
  } catch {
    // A token we cannot read is treated as short lived, so it is refreshed soon.
  }

  return Date.now() + 5 * 60 * 1000;
}

export function clearAuthToken() {
  cachedToken = null;
}

export function getApiUrl() {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!apiUrl) throw new Error("NEXT_PUBLIC_API_URL is not configured.");
  return apiUrl;
}

async function getAuthToken(forceRefresh = false) {
  // Refresh one minute before expiry so a request never fails on a stale token.
  if (!forceRefresh && cachedToken && cachedToken.expiresAt - 60_000 > Date.now()) {
    return cachedToken.token;
  }

  const result = await authClient.token();
  const token = result.data?.token;

  if (!token) {
    throw new Error("You must be signed in to do that.");
  }

  cachedToken = { token, expiresAt: readExpiryTime(token) };
  return token;
}

// Every protected API call goes through here. It adds the JWT, retries once on
// 401 with a fresh token, and returns the raw Response for the caller to read.
export async function authFetch(url: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  headers.set("Authorization", `Bearer ${await getAuthToken()}`);
  let response = await fetch(url, { ...init, headers });

  if (response.status === 401) {
    headers.set("Authorization", `Bearer ${await getAuthToken(true)}`);
    response = await fetch(url, { ...init, headers });
  }

  return response;
}
