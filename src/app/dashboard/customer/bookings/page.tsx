"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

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
import { cancelBooking, getCustomerBookings } from "@/lib/booking-api";
import { createCheckoutSession } from "@/lib/payment-api";
import { toast } from "@/components/ui/toast";
import type { Booking } from "@/types";

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(new Date(date));
}

type BookingCardProps = {
  booking: Booking;
  isPaying: boolean;
  onCancel: (booking: Booking) => void;
  onPay: (booking: Booking) => void;
};

function BookingCard({ booking, isPaying, onCancel, onPay }: BookingCardProps) {
  // A booking can be paid only after the technician marked it completed.
  const canPay = booking.status === "completed" && booking.paymentStatus === "unpaid";

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex gap-4">
        <div className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:size-24">
          <Image src={booking.serviceImage} alt={booking.serviceTitle} fill sizes="96px" className="object-cover" />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="font-semibold text-slate-950">{booking.serviceTitle}</h2>
          <p className="mt-1 text-sm text-slate-600">Technician: {booking.technicianName}</p>
          <p className="mt-1 text-sm text-slate-600">Preferred: {formatDate(booking.preferredDate)}</p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <BookingStatusBadge status={booking.status} />
        <PaymentStatusBadge status={booking.paymentStatus} />
      </div>
      <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <div>
          <p className="text-xs text-slate-500">{booking.status === "completed" ? "Final amount" : "Base price"}</p>
          <p className="font-semibold text-slate-950">${(booking.status === "completed" ? booking.finalAmount : booking.basePrice).toFixed(2)}</p>
        </div>
        {booking.status === "requested" ? (
          <Button variant="outline" onClick={() => onCancel(booking)}>Cancel Request</Button>
        ) : null}
        {canPay ? (
          <Button
            className="bg-amber-500 text-slate-950 hover:bg-amber-400"
            disabled={isPaying}
            onClick={() => onPay(booking)}
          >
            {isPaying ? "Opening Stripe..." : "Pay Now"}
          </Button>
        ) : null}
      </div>
    </article>
  );
}

export default function CustomerBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCancelling, setIsCancelling] = useState(false);
  const [payingBookingId, setPayingBookingId] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function loadBookings() {
      try {
        setBookings(await getCustomerBookings());
      } catch (error) {
        setErrorMessage(error instanceof Error ? error.message : "Unable to load bookings.");
      } finally {
        setIsLoading(false);
      }
    }
    loadBookings();
  }, []);

  async function confirmCancellation() {
    if (!selectedBooking) return;
    setIsCancelling(true);
    try {
      const updatedBooking = await cancelBooking(selectedBooking._id);
      setBookings((currentBookings) => currentBookings.map((booking) => booking._id === updatedBooking._id ? updatedBooking : booking));
      setSelectedBooking(null);
      toast.add({ title: "Request cancelled", description: "The booking has been cancelled.", type: "success" });
    } catch (error) {
      toast.add({ title: "Could not cancel request", description: error instanceof Error ? error.message : "Please try again.", type: "error" });
    } finally {
      setIsCancelling(false);
    }
  }

  async function startPayment(booking: Booking) {
    setPayingBookingId(booking._id);
    try {
      const session = await createCheckoutSession(booking._id);
      // Send the customer to Stripe's hosted checkout page.
      window.location.href = session.url;
    } catch (error) {
      toast.add({
        title: "Could not start payment",
        description: error instanceof Error ? error.message : "Please try again.",
        type: "error",
      });
      setPayingBookingId("");
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
      <section className="space-y-6">
      <header>
        <p className="text-sm font-medium text-teal-700">Customer workspace</p>
        <h1 className="mt-1 text-3xl font-semibold text-slate-950">My Bookings</h1>
        <p className="mt-2 text-slate-600">Track repair requests and their payment status.</p>
      </header>
      {isLoading ? <LoadingState label="Loading bookings..." /> : null}
      {errorMessage ? <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-700">{errorMessage}</p> : null}
      {!isLoading && !errorMessage && bookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <h2 className="text-lg font-semibold text-slate-900">You have no repair bookings yet</h2>
          <p className="mt-2 text-slate-600">Browse approved services and send your first repair request.</p>
          <Button className="mt-4 bg-teal-800 hover:bg-teal-700" render={<Link href="/services" />}>
            Browse Services
          </Button>
        </div>
      ) : null}
      {!isLoading && !errorMessage && bookings.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {bookings.map((booking) => (
            <BookingCard
              key={booking._id}
              booking={booking}
              isPaying={payingBookingId === booking._id}
              onCancel={setSelectedBooking}
              onPay={startPayment}
            />
          ))}
        </div>
      ) : null}
      <AlertDialog open={Boolean(selectedBooking)} onOpenChange={(open) => !open && setSelectedBooking(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel this repair request?</AlertDialogTitle>
            <AlertDialogDescription>This action cancels the requested booking. You can submit a new request later.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isCancelling}>Keep Request</AlertDialogCancel>
            <AlertDialogAction disabled={isCancelling} onClick={confirmCancellation} className="bg-red-600 text-white hover:bg-red-700">
              {isCancelling ? "Cancelling..." : "Cancel Request"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      </section>
    </main>
  );
}
