"use client";

import { type FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { createBooking } from "@/lib/booking-api";
import { useSession } from "@/lib/auth-client";
import type { Service } from "@/types";

type RequestRepairDialogProps = { service: Service };
type SessionUser = { name: string; email: string; role?: string };

function getTodayDate() {
  const today = new Date();
  const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000);
  return localDate.toISOString().slice(0, 10);
}

export default function RequestRepairDialog({ service }: RequestRepairDialogProps) {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const user = session?.user as SessionUser | undefined;
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function openRequestForm() {
    if (!user) {
      router.push(`/sign-in?redirect=${encodeURIComponent(`/services/${service._id}`)}`);
      return;
    }
    if (user.role !== "customer") return;
    setIsOpen(true);
  }

  async function submitRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user?.email || user.role !== "customer") return;

    const formData = new FormData(event.currentTarget);
    const preferredDate = String(formData.get("preferredDate") ?? "");
    if (preferredDate < getTodayDate()) {
      toast.add({ title: "Choose a valid date", description: "Preferred date must be today or later.", type: "error" });
      return;
    }

    setIsSubmitting(true);
    try {
      await createBooking({
        serviceId: service._id,
        customerName: user.name,
        customerEmail: user.email,
        customerPhone: String(formData.get("phone") ?? "").trim(),
        address: String(formData.get("address") ?? "").trim(),
        preferredDate,
        problemDescription: String(formData.get("problemDescription") ?? "").trim(),
      });
      toast.add({ title: "Repair requested", description: "You can track this request in My Bookings.", type: "success" });
      setIsOpen(false);
      router.push("/dashboard/customer/bookings");
    } catch (error) {
      toast.add({ title: "Request failed", description: error instanceof Error ? error.message : "Please try again.", type: "error" });
    } finally {
      setIsSubmitting(false);
    }
  }

  const canRequest = user?.role === "customer";
  const isLoggedOut = !isPending && !user;

  return (
    <div className="mt-6 border-t border-slate-100 pt-6">
      {user && !canRequest ? (
        <p className="text-sm font-medium text-slate-600">Only customers can request a repair.</p>
      ) : (
        <Button
          type="button"
          disabled={isPending}
          onClick={openRequestForm}
          className="h-11 w-full bg-amber-500 font-semibold text-slate-950 hover:bg-amber-400"
        >
          {isLoggedOut ? "Sign in to request repair" : "Request Repair"}
        </Button>
      )}

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Request {service.title}</DialogTitle>
            <DialogDescription>Share your contact details and describe the repair you need.</DialogDescription>
          </DialogHeader>
          <form className="space-y-4" onSubmit={submitRequest}>
            <label className="block text-sm font-medium text-slate-700" htmlFor="request-name">
              Name
              <Input id="request-name" className="mt-1.5" value={user?.name ?? ""} readOnly />
            </label>
            <label className="block text-sm font-medium text-slate-700" htmlFor="request-email">
              Email
              <Input id="request-email" className="mt-1.5" value={user?.email ?? ""} readOnly />
            </label>
            <label className="block text-sm font-medium text-slate-700" htmlFor="request-phone">
              Phone
              <Input id="request-phone" name="phone" className="mt-1.5" type="tel" required />
            </label>
            <label className="block text-sm font-medium text-slate-700" htmlFor="request-address">
              Address
              <Input id="request-address" name="address" className="mt-1.5" required />
            </label>
            <label className="block text-sm font-medium text-slate-700" htmlFor="request-date">
              Preferred Date
              <Input id="request-date" name="preferredDate" className="mt-1.5" type="date" min={getTodayDate()} required />
            </label>
            <label className="block text-sm font-medium text-slate-700" htmlFor="request-description">
              Problem Description
              <Textarea id="request-description" name="problemDescription" className="mt-1.5 min-h-24" minLength={20} required />
              <span className="mt-1 block text-xs font-normal text-slate-500">Please enter at least 20 characters.</span>
            </label>
            <DialogFooter>
              <Button type="button" variant="outline" disabled={isSubmitting} onClick={() => setIsOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={isSubmitting} className="bg-teal-800 hover:bg-teal-700">
                {isSubmitting ? "Sending request..." : "Send Request"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
