"use client";

import { FormEvent, useState } from "react";
import { LoaderCircle, Upload } from "lucide-react";

import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { SERVICE_CATEGORIES, SERVICE_MODES } from "@/lib/constants";
import { createService } from "@/lib/service-api";

type ServiceFormProps = {
  technicianName: string;
  technicianEmail: string;
};

type UploadResult = {
  success: boolean;
  data?: { url: string };
  message?: string;
};

export default function ServiceForm({
  technicianName,
  technicianEmail,
}: ServiceFormProps) {
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form).entries());
    const image = values.image;

    if (!(image instanceof File) || image.size === 0) {
      toast.add({
        title: "Image required",
        description: "Please choose a service image.",
        type: "error",
      });
      return;
    }

    const basePrice = Number(values.basePrice);
    if (!Number.isFinite(basePrice) || basePrice <= 0) {
      toast.add({
        title: "Invalid price",
        description: "Base price must be greater than zero.",
        type: "error",
      });
      return;
    }

    setIsLoading(true);

    try {
      const uploadData = new FormData();
      uploadData.append("image", image);

      const uploadResponse = await fetch("/api/upload", {
        method: "POST",
        body: uploadData,
      });
      const uploadResult = (await uploadResponse.json()) as UploadResult;

      if (!uploadResponse.ok || !uploadResult.success || !uploadResult.data) {
        throw new Error(uploadResult.message || "Image upload failed.");
      }

      await createService({
        title: String(values.title || "").trim(),
        category: String(values.category) as (typeof SERVICE_CATEGORIES)[number],
        description: String(values.description || "").trim(),
        image: uploadResult.data.url,
        basePrice,
        estimatedDuration: String(values.estimatedDuration || "").trim(),
        serviceMode: String(values.serviceMode) as (typeof SERVICE_MODES)[number],
        serviceArea: String(values.serviceArea || "").trim(),
        technicianName,
        technicianEmail,
      });

      toast.add({
        title: "Service submitted",
        description: "Your service is waiting for admin approval.",
        type: "success",
      });
      form.reset();
    } catch (error) {
      toast.add({
        title: "Unable to add service",
        description: error instanceof Error ? error.message : "Please try again.",
        type: "error",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
    >
      <div className="grid gap-5 md:grid-cols-2">
        <label className="block text-sm font-medium text-slate-700 md:col-span-2">
          Service title
          <input
            name="title"
            required
            minLength={3}
            className="mt-2 h-10 w-full rounded-lg border border-slate-300 px-3"
            placeholder="e.g. Smartphone screen replacement"
          />
        </label>

        <label className="block text-sm font-medium text-slate-700">
          Category
          <select
            name="category"
            required
            defaultValue=""
            className="mt-2 h-10 w-full rounded-lg border border-slate-300 px-3"
          >
            <option value="" disabled>
              Select category
            </option>
            {SERVICE_CATEGORIES.map((category) => (
              <option key={category}>{category}</option>
            ))}
          </select>
        </label>

        <label className="block text-sm font-medium text-slate-700">
          Base price (USD)
          <input
            name="basePrice"
            required
            min="0.01"
            step="0.01"
            type="number"
            className="mt-2 h-10 w-full rounded-lg border border-slate-300 px-3"
            placeholder="35"
          />
        </label>

        <label className="block text-sm font-medium text-slate-700">
          Estimated duration
          <input
            name="estimatedDuration"
            required
            className="mt-2 h-10 w-full rounded-lg border border-slate-300 px-3"
            placeholder="1-2 hours"
          />
        </label>

        <label className="block text-sm font-medium text-slate-700">
          Service mode
          <select
            name="serviceMode"
            required
            defaultValue=""
            className="mt-2 h-10 w-full rounded-lg border border-slate-300 px-3"
          >
            <option value="" disabled>
              Select mode
            </option>
            {SERVICE_MODES.map((mode) => (
              <option key={mode}>{mode}</option>
            ))}
          </select>
        </label>

        <label className="block text-sm font-medium text-slate-700 md:col-span-2">
          Service area
          <input
            name="serviceArea"
            required
            className="mt-2 h-10 w-full rounded-lg border border-slate-300 px-3"
            placeholder="Mirpur, Dhaka"
          />
        </label>

        <label className="block text-sm font-medium text-slate-700 md:col-span-2">
          Description
          <textarea
            name="description"
            required
            minLength={20}
            rows={5}
            className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2"
            placeholder="Describe what this repair includes..."
          />
        </label>

        <label className="block text-sm font-medium text-slate-700 md:col-span-2">
          Service image
          <input
            name="image"
            required
            accept="image/*"
            type="file"
            className="mt-2 block w-full rounded-lg border border-slate-300 p-2 text-sm"
          />
        </label>
      </div>

      <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
        <p className="font-semibold text-slate-900">Technician details</p>
        <p className="mt-2">
          {technicianName} · {technicianEmail}
        </p>
        <p className="mt-1 text-xs">
          These values come from your signed-in account and cannot be changed here.
        </p>
      </div>

      <Button
        disabled={isLoading}
        type="submit"
        className="h-11 w-full bg-teal-800 hover:bg-teal-700"
      >
        {isLoading ? (
          <>
            <LoaderCircle className="animate-spin" />
            Submitting service...
          </>
        ) : (
          <>
            <Upload />
            Submit for approval
          </>
        )}
      </Button>
    </form>
  );
}
