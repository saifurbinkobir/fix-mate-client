"use client";

import { useEffect, useState } from "react";

import { BookingStatusBadge, PaymentStatusBadge } from "@/components/bookings/status-badge";
import { LoadingState } from "@/components/shared/loading-state";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BOOKING_STATUSES } from "@/lib/constants";
import { getAllBookings } from "@/lib/booking-api";
import type { Booking, BookingStatus } from "@/types";

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(new Date(date));
}

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [statusFilter, setStatusFilter] = useState<BookingStatus | "all">("all");
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function loadBookings() {
      try {
        setBookings(await getAllBookings());
      } catch (error) {
        setErrorMessage(error instanceof Error ? error.message : "Unable to load bookings.");
      } finally {
        setIsLoading(false);
      }
    }
    loadBookings();
  }, []);

  const visibleBookings = statusFilter === "all"
    ? bookings
    : bookings.filter((booking) => booking.status === statusFilter);

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
      <section className="space-y-6">
      <header>
        <p className="text-sm font-medium text-teal-700">Admin workspace</p>
        <h1 className="mt-1 text-3xl font-semibold text-slate-950">All Bookings</h1>
        <p className="mt-2 text-slate-600">Review repair requests across the platform.</p>
      </header>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label htmlFor="admin-booking-status" className="text-sm font-medium text-slate-700">Filter by status</label>
        <Select value={statusFilter} onValueChange={(value) => value && setStatusFilter(value as BookingStatus | "all")}>
          <SelectTrigger id="admin-booking-status" className="w-52 bg-white"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {BOOKING_STATUSES.map((status) => <SelectItem key={status} value={status}>{status.replace("-", " ")}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      {isLoading ? <LoadingState label="Loading bookings..." /> : null}
      {errorMessage ? <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-700">{errorMessage}</p> : null}
      {!isLoading && !errorMessage && visibleBookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-600">No bookings match this status.</div>
      ) : null}
      {!isLoading && !errorMessage && visibleBookings.length > 0 ? (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="bg-slate-50 text-slate-600"><tr>{["Service", "Customer", "Technician", "Date", "Status", "Payment", "Amount"].map((heading) => <th key={heading} className="px-4 py-3 font-semibold">{heading}</th>)}</tr></thead>
            <tbody>
              {visibleBookings.map((booking) => (
                <tr key={booking._id} className="border-t border-slate-100">
                  <td className="px-4 py-4 font-medium text-slate-950">{booking.serviceTitle}</td>
                  <td className="px-4 py-4"><p className="font-medium text-slate-900">{booking.customerName}</p><p className="text-xs text-slate-500">{booking.customerEmail}</p></td>
                  <td className="px-4 py-4">{booking.technicianName}</td>
                  <td className="px-4 py-4">{formatDate(booking.preferredDate)}</td>
                  <td className="px-4 py-4"><BookingStatusBadge status={booking.status} /></td>
                  <td className="px-4 py-4"><PaymentStatusBadge status={booking.paymentStatus} /></td>
                  <td className="px-4 py-4">${(booking.status === "completed" ? booking.finalAmount : booking.basePrice).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
      </section>
    </main>
  );
}
