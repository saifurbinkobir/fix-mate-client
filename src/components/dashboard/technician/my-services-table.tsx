"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { LoaderCircle, Pencil, Plus, Trash2, Upload } from "lucide-react";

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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "@/components/ui/toast";
import { SERVICE_CATEGORIES, SERVICE_MODES } from "@/lib/constants";
import {
  deleteService,
  getTechnicianServices,
  updateService,
  updateServiceAvailability,
  type UpdateServiceInput,
} from "@/lib/service-api";
import type { Service } from "@/types";

type MyServicesTableProps = {
  technicianEmail: string;
};

type EditServiceDialogProps = {
  service: Service | null;
  technicianEmail: string;
  onOpenChange: (open: boolean) => void;
  onSaved: (service: Service) => void;
};

type UploadResult = {
  success: boolean;
  data?: { url: string };
  message?: string;
};

function getStatusVariant(status: Service["approvalStatus"]) {
  if (status === "approved") return "default" as const;
  if (status === "rejected") return "destructive" as const;
  return "secondary" as const;
}

function getStatusLabel(status: Service["approvalStatus"]) {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

function EditServiceDialog({
  service,
  technicianEmail,
  onOpenChange,
  onSaved,
}: EditServiceDialogProps) {
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!service) return;

    const values = Object.fromEntries(new FormData(event.currentTarget).entries());
    const selectedImage = values.image;
    let imageUrl = service.image;

    if (selectedImage instanceof File && selectedImage.size > 0) {
      const uploadData = new FormData();
      uploadData.append("image", selectedImage);

      const uploadResponse = await fetch("/api/upload", {
        method: "POST",
        body: uploadData,
      });
      const uploadResult = (await uploadResponse.json()) as UploadResult;

      if (!uploadResponse.ok || !uploadResult.success || !uploadResult.data) {
        throw new Error(uploadResult.message || "Image upload failed.");
      }

      imageUrl = uploadResult.data.url;
    }

    const input: UpdateServiceInput = {
      title: String(values.title).trim(),
      category: String(values.category) as UpdateServiceInput["category"],
      description: String(values.description).trim(),
      image: imageUrl,
      basePrice: Number(values.basePrice),
      estimatedDuration: String(values.estimatedDuration).trim(),
      serviceMode: String(values.serviceMode) as UpdateServiceInput["serviceMode"],
      serviceArea: String(values.serviceArea).trim(),
    };

    setIsSaving(true);

    try {
      const savedService = await updateService(
        service._id,
        technicianEmail,
        input
      );
      onSaved(savedService);
      onOpenChange(false);
      toast.add({
        title: "Service updated",
        description: "Your service is waiting for admin approval again.",
        type: "success",
      });
    } catch (error) {
      toast.add({
        title: "Unable to update service",
        description: error instanceof Error ? error.message : "Please try again.",
        type: "error",
      });
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Dialog open={Boolean(service)} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit service</DialogTitle>
          <DialogDescription>
            Update the service details. Editing sends it back for approval.
          </DialogDescription>
        </DialogHeader>

        {service ? (
          <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
            <label className="text-sm font-medium md:col-span-2">
              Title
              <input
                name="title"
                required
                minLength={3}
                defaultValue={service.title}
                className="mt-1 h-10 w-full rounded-lg border px-3"
              />
            </label>

            <label className="text-sm font-medium">
              Category
              <select
                name="category"
                required
                defaultValue={service.category}
                className="mt-1 h-10 w-full rounded-lg border px-3"
              >
                {SERVICE_CATEGORIES.map((category) => (
                  <option key={category}>{category}</option>
                ))}
              </select>
            </label>

            <label className="text-sm font-medium">
              Base price (USD)
              <input
                name="basePrice"
                required
                min="0.01"
                step="0.01"
                type="number"
                defaultValue={service.basePrice}
                className="mt-1 h-10 w-full rounded-lg border px-3"
              />
            </label>

            <label className="text-sm font-medium">
              Estimated duration
              <input
                name="estimatedDuration"
                required
                defaultValue={service.estimatedDuration}
                className="mt-1 h-10 w-full rounded-lg border px-3"
              />
            </label>

            <label className="text-sm font-medium">
              Service mode
              <select
                name="serviceMode"
                required
                defaultValue={service.serviceMode}
                className="mt-1 h-10 w-full rounded-lg border px-3"
              >
                {SERVICE_MODES.map((mode) => (
                  <option key={mode}>{mode}</option>
                ))}
              </select>
            </label>

            <label className="text-sm font-medium md:col-span-2">
              Service area
              <input
                name="serviceArea"
                required
                defaultValue={service.serviceArea}
                className="mt-1 h-10 w-full rounded-lg border px-3"
              />
            </label>

            <label className="text-sm font-medium md:col-span-2">
              Description
              <textarea
                name="description"
                required
                minLength={20}
                rows={4}
                defaultValue={service.description}
                className="mt-1 w-full rounded-lg border px-3 py-2"
              />
            </label>

            <label className="text-sm font-medium md:col-span-2">
              Service image
              <input
                name="image"
                type="file"
                accept="image/*"
                className="mt-1 block w-full rounded-lg border px-3 py-2 text-sm"
              />
              <span className="mt-1 block text-xs font-normal text-slate-500">
                Choose a new image only if you want to replace the current one.
              </span>
            </label>

            <DialogFooter className="md:col-span-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving ? (
                  <LoaderCircle className="animate-spin" />
                ) : (
                  <Upload />
                )}
                Save changes
              </Button>
            </DialogFooter>
          </form>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

export default function MyServicesTable({
  technicianEmail,
}: MyServicesTableProps) {
  const [services, setServices] = useState<Service[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [serviceToEdit, setServiceToEdit] = useState<Service | null>(null);
  const [serviceToDelete, setServiceToDelete] = useState<Service | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    async function loadServices() {
      try {
        const technicianServices = await getTechnicianServices(technicianEmail);
        setServices(technicianServices);
      } catch (error) {
        toast.add({
          title: "Unable to load services",
          description: error instanceof Error ? error.message : "Please try again.",
          type: "error",
        });
      } finally {
        setIsLoading(false);
      }
    }

    loadServices();
  }, [technicianEmail]);

  async function handleAvailabilityChange(
    service: Service,
    isAvailable: boolean
  ) {
    try {
      const updatedService = await updateServiceAvailability(
        service._id,
        technicianEmail,
        isAvailable
      );
      setServices((currentServices) =>
        currentServices.map((currentService) =>
          currentService._id === updatedService._id
            ? updatedService
            : currentService
        )
      );
      toast.add({
        title: "Availability updated",
        description: isAvailable
          ? "This service is now available."
          : "This service is now unavailable.",
        type: "success",
      });
    } catch (error) {
      toast.add({
        title: "Unable to update availability",
        description: error instanceof Error ? error.message : "Please try again.",
        type: "error",
      });
    }
  }

  async function handleDelete() {
    if (!serviceToDelete) return;

    setIsDeleting(true);

    try {
      await deleteService(serviceToDelete._id, technicianEmail);
      setServices((currentServices) =>
        currentServices.filter(
          (service) => service._id !== serviceToDelete._id
        )
      );
      setServiceToDelete(null);
      toast.add({
        title: "Service deleted",
        description: "The service was removed successfully.",
        type: "success",
      });
    } catch (error) {
      toast.add({
        title: "Unable to delete service",
        description: error instanceof Error ? error.message : "Please try again.",
        type: "error",
      });
    } finally {
      setIsDeleting(false);
    }
  }

  if (isLoading) {
    return <p className="text-sm text-slate-600">Loading your services...</p>;
  }

  if (services.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
        <p className="font-medium text-slate-900">You have not added any services yet.</p>
        <Button className="mt-4" render={<Link href="/dashboard/technician/add-service" />}>
          <Plus />
          Add your first service
        </Button>
      </div>
    );
  }

  return (
    <>
      <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Service</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Available</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {services.map((service) => (
              <TableRow key={service._id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Image
                      src={service.image}
                      alt={service.title}
                      width={64}
                      height={48}
                      className="h-12 w-16 rounded-md object-cover"
                    />
                    <span className="max-w-48 truncate font-medium text-slate-900">
                      {service.title}
                    </span>
                  </div>
                </TableCell>
                <TableCell>{service.category}</TableCell>
                <TableCell>${service.basePrice.toFixed(2)}</TableCell>
                <TableCell>
                  <Badge variant={getStatusVariant(service.approvalStatus)}>
                    {getStatusLabel(service.approvalStatus)}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={service.isAvailable}
                      onCheckedChange={(checked) =>
                        handleAvailabilityChange(service, checked)
                      }
                      aria-label={`Toggle availability for ${service.title}`}
                    />
                    <span className="text-xs text-slate-600">
                      {service.isAvailable ? "On" : "Off"}
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setServiceToEdit(service)}
                    >
                      <Pencil />
                      Edit
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => setServiceToDelete(service)}
                    >
                      <Trash2 />
                      Delete
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <EditServiceDialog
        service={serviceToEdit}
        technicianEmail={technicianEmail}
        onOpenChange={(open) => {
          if (!open) setServiceToEdit(null);
        }}
        onSaved={(updatedService) => {
          setServices((currentServices) =>
            currentServices.map((service) =>
              service._id === updatedService._id ? updatedService : service
            )
          );
        }}
      />

      <AlertDialog
        open={Boolean(serviceToDelete)}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setServiceToDelete(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this service?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. The service will be removed from your
              service list.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={isDeleting}
              onClick={handleDelete}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              {isDeleting ? <LoaderCircle className="animate-spin" /> : null}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
