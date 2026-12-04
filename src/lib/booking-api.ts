import { authFetch, getApiUrl } from "@/lib/auth-fetch";
import type {
  ApiResponse,
  Booking,
  BookingStatus,
  CreateBookingInput,
} from "@/types";

async function readBookingResponse<T>(response: Response) {
  const result = (await response.json()) as ApiResponse<T>;
  if (!response.ok || !result.success) {
    throw new Error(result.message || "The booking request failed.");
  }
  return result.data;
}

// The customer name and email are added by the server from the JWT.
export async function createBooking(
  input: Omit<CreateBookingInput, "customerName" | "customerEmail">
) {
  const response = await authFetch(`${getApiUrl()}/api/bookings`, {
    method: "POST",
    body: JSON.stringify(input),
  });
  const booking = await readBookingResponse<Booking>(response);
  if (!booking) throw new Error("The booking was not returned.");
  return booking;
}

async function getBookings(path: string) {
  const response = await authFetch(`${getApiUrl()}${path}`, { cache: "no-store" });
  return (await readBookingResponse<Booking[]>(response)) ?? [];
}

export function getCustomerBookings() {
  return getBookings("/api/bookings/my");
}

export function getTechnicianBookings() {
  return getBookings("/api/bookings/technician");
}

export function getAllBookings() {
  return getBookings("/api/admin/bookings");
}

export async function cancelBooking(bookingId: string) {
  const response = await authFetch(
    `${getApiUrl()}/api/bookings/${encodeURIComponent(bookingId)}/cancel`,
    { method: "PATCH" }
  );
  const booking = await readBookingResponse<Booking>(response);
  if (!booking) throw new Error("The cancelled booking was not returned.");
  return booking;
}

export async function updateBookingStatus(
  bookingId: string,
  status: BookingStatus,
  finalAmount?: number
) {
  const response = await authFetch(
    `${getApiUrl()}/api/bookings/${encodeURIComponent(bookingId)}/status`,
    {
      method: "PATCH",
      body: JSON.stringify({ status, finalAmount }),
    }
  );
  const booking = await readBookingResponse<Booking>(response);
  if (!booking) throw new Error("The updated booking was not returned.");
  return booking;
}
