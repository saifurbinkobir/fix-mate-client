"use client";

import { useEffect, useState } from "react";

import { useDashboardUser } from "@/components/dashboard/dashboard-shell";
import { LoadingState } from "@/components/shared/loading-state";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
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
import { getAdminUsers, updateUserRole } from "@/lib/admin-api";
import type { AdminUser } from "@/types";

function getInitial(name: string) {
  return name.charAt(0).toUpperCase();
}

function formatJoinedDate(date: string) {
  return new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(
    new Date(date)
  );
}

export default function AdminUsersPage() {
  const admin = useDashboardUser();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingUserId, setUpdatingUserId] = useState("");

  useEffect(() => {
    async function loadUsers() {
      try {
        setUsers(await getAdminUsers());
      } catch (error) {
        toast.add({
          title: "Unable to load users",
          description:
            error instanceof Error ? error.message : "Please try again.",
          type: "error",
        });
      } finally {
        setIsLoading(false);
      }
    }

    loadUsers();
  }, []);

  async function handleRoleChange(user: AdminUser, role: string | null) {
    if (!role || role === user.role || user.email === admin.email) return;

    setUpdatingUserId(user._id);

    try {
      const updatedUser = await updateUserRole(
        user._id,
        role as AdminUser["role"]
      );
      setUsers((currentUsers) =>
        currentUsers.map((currentUser) =>
          currentUser._id === updatedUser._id ? updatedUser : currentUser
        )
      );
      toast.add({
        title: "Role updated",
        description: `${user.name}'s role is now ${updatedUser.role}.`,
        type: "success",
      });
    } catch (error) {
      toast.add({
        title: "Unable to update role",
        description:
          error instanceof Error ? error.message : "Please try again.",
        type: "error",
      });
    } finally {
      setUpdatingUserId("");
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
      <section className="space-y-6">
        <div>
          <p className="text-sm font-medium text-teal-700">Admin workspace</p>
          <h1 className="mt-1 text-3xl font-semibold text-slate-900">
            Manage Users
          </h1>
          <p className="mt-2 text-slate-600">
            Review accounts and manage their roles.
          </p>
        </div>

        {isLoading ? <LoadingState label="Loading users..." /> : null}

        {!isLoading && users.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-slate-600">
            No users found.
          </p>
        ) : null}

        {!isLoading && users.length > 0 ? (
          <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Joined</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => {
                const isCurrentAdmin = user.email === admin.email;

                return (
                  <TableRow key={user._id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarImage src={user.image || undefined} alt={user.name} />
                          <AvatarFallback>{getInitial(user.name)}</AvatarFallback>
                        </Avatar>
                        <span className="font-medium text-slate-900">
                          {user.name}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>
                      <Select
                        value={user.role}
                        onValueChange={(role) => handleRoleChange(user, role)}
                        disabled={isCurrentAdmin || updatingUserId === user._id}
                      >
                        <SelectTrigger className="w-36">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="customer">Customer</SelectItem>
                          <SelectItem value="technician">Technician</SelectItem>
                          <SelectItem value="admin">Admin</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      {user.createdAt ? formatJoinedDate(user.createdAt) : "—"}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          </div>
        ) : null}
      </section>
    </main>
  );
}
