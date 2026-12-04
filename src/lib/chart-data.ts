import { BOOKING_STATUSES } from "@/lib/constants";
import type { Booking, ChartDataPoint } from "@/types";

// Count the user's bookings for every status so a chart can draw one bar per status.
// Statuses with no bookings are still returned (count 0) to keep the chart steady.
export function buildBookingsByStatus(bookings: Booking[]): ChartDataPoint[] {
  return BOOKING_STATUSES.map((status) => ({
    label: status,
    count: bookings.filter((booking) => booking.status === status).length,
  }));
}
