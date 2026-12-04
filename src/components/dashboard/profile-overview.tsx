import Link from "next/link";

import type { DashboardUser } from "@/components/dashboard/dashboard-shell";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type ProfileOverviewProps = {
  user: DashboardUser;
};

function getInitial(name: string) {
  return name.trim().charAt(0).toUpperCase() || "U";
}

function hasMissingProfileDetails(user: DashboardUser) {
  return !user.phone?.trim() || !user.area?.trim() || !user.bio?.trim() || !user.image?.trim();
}

function ProfileDetail({ label, value }: { label: string; value?: string }) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 break-words text-sm text-slate-800">{value?.trim() || "Not added"}</p>
    </div>
  );
}

export default function ProfileOverview({ user }: ProfileOverviewProps) {
  return (
    <div className="space-y-4">
      {hasMissingProfileDetails(user) ? (
        <section className="flex flex-col gap-4 rounded-xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm leading-6 text-amber-950">
            Your profile has some missing details like phone, area, bio, or profile photo. Please update your details.
          </p>
          <Link
            href="/dashboard/profile"
            className={cn(buttonVariants(), "shrink-0 bg-teal-800 hover:bg-teal-700")}
          >
            Update Profile
          </Link>
        </section>
      ) : null}

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center gap-4 border-b border-slate-100 pb-5">
          <Avatar size="lg" className="size-14">
            <AvatarImage src={user.image || undefined} alt={user.name} />
            <AvatarFallback>{getInitial(user.name)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <h2 className="truncate text-lg font-semibold text-slate-950">{user.name}</h2>
            <p className="truncate text-sm text-slate-500">{user.email}</p>
          </div>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <ProfileDetail label="Phone" value={user.phone} />
          <ProfileDetail label="Area" value={user.area} />
          <div className="sm:col-span-2">
            <ProfileDetail label="Bio" value={user.bio} />
          </div>
        </div>
      </section>
    </div>
  );
}
