"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

import { useDashboardUser } from "@/components/dashboard/dashboard-shell";
import { LoadingState } from "@/components/shared/loading-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "@/components/ui/toast";
import { getAdminServices, updateServiceApproval } from "@/lib/admin-api";
import type { Service } from "@/types";

type ApprovalFilter = "all" | Service["approvalStatus"];

function getStatusVariant(status: Service["approvalStatus"]) {
  if (status === "approved") return "default" as const;
  if (status === "rejected") return "destructive" as const;
  return "secondary" as const;
}

function getStatusLabel(status: Service["approvalStatus"]) {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export default function AdminServicesPage() {
  useDashboardUser();
  const [services, setServices] = useState<Service[]>([]);
  const [filter, setFilter] = useState<ApprovalFilter>("all");
  const [isLoading, setIsLoading] = useState(true);
  const [updatingServiceId, setUpdatingServiceId] = useState("");

  useEffect(() => {
    async function loadServices() {
      setIsLoading(true);

      try {
        setServices(
          await getAdminServices(filter === "all" ? undefined : filter)
        );
      } catch (error) {
        toast.add({
          title: "Unable to load services",
          description:
            error instanceof Error ? error.message : "Please try again.",
          type: "error",
        });
      } finally {
        setIsLoading(false);
      }
    }

    loadServices();
  }, [filter]);

  async function handleApprovalChange(
    service: Service,
    approvalStatus: "approved" | "rejected"
  ) {
    setUpdatingServiceId(service._id);

    try {
      const updatedService = await updateServiceApproval(
        service._id,
        approvalStatus
      );
      setServices((currentServices) =>
        filter !== "all"
          ? currentServices.filter((item) => item._id !== updatedService._id)
          : currentServices.map((item) =>
              item._id === updatedService._id ? updatedService : item
            )
      );
      toast.add({
        title: `Service ${approvalStatus}`,
        description: `${service.title} was marked as ${approvalStatus}.`,
        type: "success",
      });
    } catch (error) {
      toast.add({
        title: "Unable to update service",
        description:
          error instanceof Error ? error.message : "Please try again.",
        type: "error",
      });
    } finally {
      setUpdatingServiceId("");
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
      <section className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-medium text-teal-700">Admin workspace</p>
            <h1 className="mt-1 text-3xl font-semibold text-slate-900">
              Service Approval
            </h1>
            <p className="mt-2 text-slate-600">
              Review services submitted by technicians.
            </p>
          </div>

          <Select
            value={filter}
            onValueChange={(value) =>
              setFilter((value || "all") as ApprovalFilter)
            }
          >
            <SelectTrigger className="w-44">
              <SelectValue placeholder="All statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {isLoading ? <LoadingState label="Loading services..." /> : null}

        {!isLoading && services.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-slate-600">
            No services match this approval status.
          </p>
        ) : null}

        {!isLoading && services.length > 0 ? (
          <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Service</TableHead>
                <TableHead>Technician</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Availability</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Action</TableHead>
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
                  <TableCell>
                    <div>
                      <p className="font-medium text-slate-900">
                        {service.technicianName}
                      </p>
                      <p className="text-xs text-slate-500">
                        {service.technicianEmail}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>{service.category}</TableCell>
                  <TableCell>${service.basePrice.toFixed(2)}</TableCell>
                  <TableCell>
                    {service.isAvailable ? "Available" : "Unavailable"}
                  </TableCell>
                  <TableCell>
                    <Badge variant={getStatusVariant(service.approvalStatus)}>
                      {getStatusLabel(service.approvalStatus)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        disabled={
                          updatingServiceId === service._id ||
                          service.approvalStatus === "approved"
                        }
                        onClick={() =>
                          handleApprovalChange(service, "approved")
                        }
                      >
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        disabled={
                          updatingServiceId === service._id ||
                          service.approvalStatus === "rejected"
                        }
                        onClick={() =>
                          handleApprovalChange(service, "rejected")
                        }
                      >
                        Reject
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          </div>
        ) : null}
      </section>
    </main>
  );
}
