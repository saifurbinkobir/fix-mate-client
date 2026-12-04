"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";

import { BookingStatusBadge, PaymentStatusBadge } from "@/components/bookings/status-badge";
import { LoadingState } from "@/components/shared/loading-state";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getTechnicianBookings, updateBookingStatus } from "@/lib/booking-api";
import { TECHNICIAN_BOOKING_FILTERS } from "@/lib/constants";
import { toast } from "@/components/ui/toast";
import type { Booking, BookingStatus } from "@/types";

type BookingFilter = (typeof TECHNICIAN_BOOKING_FILTERS)[number];
type DialogState = { booking: Booking; action: "reject" | "complete" } | null;

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(new Date(date));
}

export default function TechnicianRequestsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [filter, setFilter] = useState<BookingFilter>("all");
  const [dialogState, setDialogState] = useState<DialogState>(null);
  const [finalAmount, setFinalAmount] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function loadBookings() {
      try {
        setBookings(await getTechnicianBookings());
      } catch (error) {
        setErrorMessage(error instanceof Error ? error.message : "Unable to load requests.");
      } finally {
        setIsLoading(false);
      }
    }
    loadBookings();
  }, []);

  async function changeStatus(booking: Booking, status: BookingStatus, amount?: number) {
    setIsUpdating(true);
    try {
      const updatedBooking = await updateBookingStatus(booking._id, status, amount);
      setBookings((currentBookings) => currentBookings.map((item) => item._id === updatedBooking._id ? updatedBooking : item));
      setDialogState(null);
      toast.add({ title: "Booking updated", description: `Request is now ${status.replace("-", " ")}.`, type: "success" });
    } catch (error) {
      toast.add({ title: "Could not update booking", description: error instanceof Error ? error.message : "Please try again.", type: "error" });
    } finally {
      setIsUpdating(false);
    }
  }

  function openCompletionDialog(booking: Booking) {
    setFinalAmount(String(booking.basePrice));
    setDialogState({ booking, action: "complete" });
  }

  async function submitCompletion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!dialogState || dialogState.action !== "complete") return;
    const amount = Number(finalAmount);
    if (!Number.isFinite(amount) || amount <= 0) {
      toast.add({ title: "Enter a valid amount", description: "Final amount must be greater than zero.", type: "error" });
      return;
    }
    await changeStatus(dialogState.booking, "completed", amount);
  }

  const visibleBookings = filter === "all"
    ? bookings
    : bookings.filter((booking) => booking.status === filter);

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
      <section className="space-y-6">
      <header>
        <p className="text-sm font-medium text-teal-700">Technician workspace</p>
        <h1 className="mt-1 text-3xl font-semibold text-slate-950">Repair Requests</h1>
        <p className="mt-2 text-slate-600">Review customer details and update your assigned jobs.</p>
      </header>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label htmlFor="technician-request-status" className="text-sm font-medium text-slate-700">Filter by status</label>
        <Select value={filter} onValueChange={(value) => value && setFilter(value as BookingFilter)}>
          <SelectTrigger id="technician-request-status" className="w-52 bg-white"><SelectValue /></SelectTrigger>
          <SelectContent>
            {TECHNICIAN_BOOKING_FILTERS.map((status) => <SelectItem key={status} value={status}>{status === "all" ? "All statuses" : status.replace("-", " ")}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      {isLoading ? <LoadingState label="Loading requests..." /> : null}
      {errorMessage ? <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-700">{errorMessage}</p> : null}
      {!isLoading && !errorMessage && visibleBookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          {filter === "all" ? (
            <>
              <h2 className="text-lg font-semibold text-slate-900">No repair requests yet</h2>
              <p className="mt-2 text-slate-600">Customer requests for your services will appear here.</p>
              <Button className="mt-4 bg-teal-800 hover:bg-teal-700" render={<Link href="/dashboard/technician/my-services" />}>
                View My Services
              </Button>
            </>
          ) : (
            <>
              <h2 className="text-lg font-semibold text-slate-900">No requests with this status</h2>
              <p className="mt-2 text-slate-600">Try another status or show every request.</p>
              <Button className="mt-4" variant="outline" onClick={() => setFilter("all")}>
                Show all requests
              </Button>
            </>
          )}
        </div>
      ) : null}
      {!isLoading && !errorMessage && visibleBookings.length > 0 ? (
        <div className="space-y-4">
          {visibleBookings.map((booking) => (
            <article key={booking._id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-slate-950">{booking.serviceTitle}</h2>
                  <p className="mt-1 text-sm text-slate-600">Customer: {booking.customerName} · {booking.customerPhone}</p>
                  <p className="mt-1 text-sm text-slate-600">Preferred date: {formatDate(booking.preferredDate)}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <BookingStatusBadge status={booking.status} />
                  {booking.status === "completed" ? <PaymentStatusBadge status={booking.paymentStatus} /> : null}
                </div>
              </div>
              <p className="mt-3 text-sm text-slate-700"><span className="font-medium">Address:</span> {booking.address}</p>
              <p className="mt-2 text-sm leading-6 text-slate-600">{booking.problemDescription}</p>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <p className="text-sm text-slate-600">Base price: <span className="font-semibold text-slate-950">${booking.basePrice.toFixed(2)}</span></p>
                <div className="flex flex-wrap gap-2">
                  {booking.status === "requested" ? <>
                    <Button variant="outline" disabled={isUpdating} onClick={() => setDialogState({ booking, action: "reject" })}>Reject</Button>
                    <Button disabled={isUpdating} className="bg-teal-800 hover:bg-teal-700" onClick={() => changeStatus(booking, "accepted")}>Accept</Button>
                  </> : null}
                  {booking.status === "accepted" ? <Button disabled={isUpdating} className="bg-teal-800 hover:bg-teal-700" onClick={() => changeStatus(booking, "in-progress")}>Start Work</Button> : null}
                  {booking.status === "in-progress" ? <Button disabled={isUpdating} className="bg-teal-800 hover:bg-teal-700" onClick={() => openCompletionDialog(booking)}>Mark Completed</Button> : null}
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : null}

      <AlertDialog open={dialogState?.action === "reject"} onOpenChange={(open) => !open && setDialogState(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reject this repair request?</AlertDialogTitle>
            <AlertDialogDescription>This request will be closed and cannot move to another status.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isUpdating}>Keep Request</AlertDialogCancel>
            <AlertDialogAction disabled={isUpdating} className="bg-red-600 text-white hover:bg-red-700" onClick={(event) => {
              event.preventDefault();
              if (dialogState?.action === "reject") void changeStatus(dialogState.booking, "rejected");
            }}>{isUpdating ? "Rejecting..." : "Reject Request"}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={dialogState?.action === "complete"} onOpenChange={(open) => !open && setDialogState(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Complete repair job</DialogTitle>
            <DialogDescription>Enter the final amount to charge after the repair is complete.</DialogDescription>
          </DialogHeader>
          <form className="space-y-4" onSubmit={submitCompletion}>
            <label htmlFor="final-amount" className="block text-sm font-medium text-slate-700">Final amount (USD)
              <Input id="final-amount" className="mt-1.5" type="number" min="0.01" step="0.01" value={finalAmount} onChange={(event) => setFinalAmount(event.target.value)} required />
            </label>
            <DialogFooter>
              <Button type="button" variant="outline" disabled={isUpdating} onClick={() => setDialogState(null)}>Cancel</Button>
              <Button type="submit" disabled={isUpdating} className="bg-teal-800 hover:bg-teal-700">{isUpdating ? "Saving..." : "Mark Completed"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      </section>
    </main>
  );
}
