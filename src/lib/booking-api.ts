import type {
  ApiResponse,
  Booking,
  BookingStatus,
  CreateBookingInput,
} from "@/types";

function getApiUrl() {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!apiUrl) throw new Error("NEXT_PUBLIC_API_URL is not configured.");
  return apiUrl;
}

async function readBookingResponse<T>(response: Response) {
  const result = (await response.json()) as ApiResponse<T>;
  if (!response.ok || !result.success) {
    throw new Error(result.message || "The booking request failed.");
  }
  return result.data;
}

export async function createBooking(input: CreateBookingInput) {
  const response = await fetch(`${getApiUrl()}/api/bookings`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const booking = await readBookingResponse<Booking>(response);
  if (!booking) throw new Error("The booking was not returned.");
  return booking;
}

async function getBookings(path: string) {
  const response = await fetch(`${getApiUrl()}${path}`, { cache: "no-store" });
  return (await readBookingResponse<Booking[]>(response)) ?? [];
}

export function getCustomerBookings(customerEmail: string) {
  return getBookings(
    `/api/bookings/my?customerEmail=${encodeURIComponent(customerEmail)}`
  );
}

export function getTechnicianBookings(technicianEmail: string) {
  return getBookings(
    `/api/bookings/technician?technicianEmail=${encodeURIComponent(technicianEmail)}`
  );
}

export function getAllBookings() {
  return getBookings("/api/admin/bookings");
}

export async function cancelBooking(bookingId: string, customerEmail: string) {
  const response = await fetch(
    `${getApiUrl()}/api/bookings/${encodeURIComponent(bookingId)}/cancel`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ customerEmail }),
    }
  );
  const booking = await readBookingResponse<Booking>(response);
  if (!booking) throw new Error("The cancelled booking was not returned.");
  return booking;
}

export async function updateBookingStatus(
  bookingId: string,
  technicianEmail: string,
  status: BookingStatus,
  finalAmount?: number
) {
  const response = await fetch(
    `${getApiUrl()}/api/bookings/${encodeURIComponent(bookingId)}/status`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ technicianEmail, status, finalAmount }),
    }
  );
  const booking = await readBookingResponse<Booking>(response);
  if (!booking) throw new Error("The updated booking was not returned.");
  return booking;
}
