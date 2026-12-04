import type { BookingStatus, PaymentStatus } from "@/types";

const bookingStatusStyles: Record<BookingStatus, string> = {
  requested: "bg-blue-50 text-blue-700",
  accepted: "bg-indigo-50 text-indigo-700",
  "in-progress": "bg-amber-50 text-amber-800",
  completed: "bg-green-50 text-green-700",
  rejected: "bg-red-50 text-red-700",
  cancelled: "bg-slate-100 text-slate-600",
};

const bookingStatusLabels: Record<BookingStatus, string> = {
  requested: "Requested",
  accepted: "Accepted",
  "in-progress": "In Progress",
  completed: "Completed",
  rejected: "Rejected",
  cancelled: "Cancelled",
};

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${bookingStatusStyles[status]}`}>
      {bookingStatusLabels[status]}
    </span>
  );
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const style = status === "paid" ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-800";
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${style}`}>
      {status === "paid" ? "Paid" : "Unpaid"}
    </span>
  );
}
