"use client";

import type { ReactNode } from "react";
import { createContext, useContext, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  BriefcaseBusiness,
  ClipboardList,
  Home,
  LogOut,
  Menu,
  Receipt,
  Settings,
  Users,
  Wrench,
  X,
} from "lucide-react";

import BrandLogo from "@/components/layout/brand-logo";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { signOut } from "@/lib/auth-client";
import { clearAuthToken } from "@/lib/auth-fetch";
import { toast } from "@/components/ui/toast";

export type DashboardUser = {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role?: string;
  phone?: string;
  area?: string;
  bio?: string;
};

type DashboardShellProps = {
  user: DashboardUser;
  children: ReactNode;
};

type MenuItem = {
  label: string;
  href: string;
  icon: typeof Home;
};

const dashboardUserContext = createContext<DashboardUser | null>(null);

const menuItems: Record<string, MenuItem[]> = {
  admin: [
    { label: "Dashboard", href: "/dashboard/admin", icon: Home },
    { label: "Bookings", href: "/dashboard/admin/bookings", icon: ClipboardList },
    { label: "Services", href: "/dashboard/admin/services", icon: BriefcaseBusiness },
    { label: "Transactions", href: "/dashboard/admin/transactions", icon: Receipt },
    { label: "Users", href: "/dashboard/admin/users", icon: Users },
    { label: "Update Profile", href: "/dashboard/profile", icon: Settings },
  ],
  technician: [
    { label: "Dashboard", href: "/dashboard/technician", icon: Home },
    { label: "Add Service", href: "/dashboard/technician/add-service", icon: Wrench },
    { label: "My Services", href: "/dashboard/technician/my-services", icon: BriefcaseBusiness },
    { label: "Requests", href: "/dashboard/technician/requests", icon: ClipboardList },
    { label: "Update Profile", href: "/dashboard/profile", icon: Settings },
  ],
  customer: [
    { label: "Dashboard", href: "/dashboard/customer", icon: Home },
    { label: "Bookings", href: "/dashboard/customer/bookings", icon: ClipboardList },
    { label: "Payments", href: "/dashboard/customer/payments", icon: Receipt },
    { label: "Update Profile", href: "/dashboard/profile", icon: Settings },
  ],
};

function getInitial(name: string) {
  return name.trim().charAt(0).toUpperCase() || "U";
}

function getRoleLabel(role?: string) {
  if (role === "admin") return "Admin";
  if (role === "technician") return "Technician";
  return "Customer";
}

export function useDashboardUser() {
  const user = useContext(dashboardUserContext);

  if (!user) {
    throw new Error("useDashboardUser must be used inside the dashboard layout.");
  }

  return user;
}

export default function DashboardShell({ user, children }: DashboardShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const role = user.role === "admin" || user.role === "technician" ? user.role : "customer";

  async function handleSignOut() {
    await signOut();
    // Drop the cached JWT too, so a later sign-in always gets a new one.
    clearAuthToken();
    toast.add({
      title: "Signed out",
      description: "You have been signed out of FixMate.",
      type: "success",
    });
    router.push("/sign-in");
  }

  function navigateTo(href: string) {
    setIsMobileMenuOpen(false);
    router.push(href);
  }

  const sidebarMenuItems = menuItems[role];

  return (
    <dashboardUserContext.Provider value={user}>
      <div className="min-h-screen bg-slate-50">
        <aside
          className={`${isMobileMenuOpen ? "flex" : "hidden"} fixed inset-y-0 left-0 z-40 w-72 flex-col border-r border-slate-200 bg-white lg:flex`}
        >
          <div className="flex h-20 items-center gap-3 border-b border-slate-100 px-6">
            <BrandLogo />
            <button
              type="button"
              className="ml-auto rounded-md p-2 text-slate-500 lg:hidden"
              onClick={() => setIsMobileMenuOpen(false)}
              aria-label="Close dashboard menu"
            >
              <X className="size-5" />
            </button>
          </div>

          <nav className="flex-1 space-y-1 p-4" aria-label="Dashboard navigation">
            {sidebarMenuItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;

              return (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => navigateTo(item.href)}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium ${isActive ? "bg-teal-50 text-teal-800" : "text-slate-600 hover:bg-slate-50 hover:text-slate-950"}`}
                >
                  <Icon className="size-4" aria-hidden="true" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="border-t border-slate-100 p-4">
            <UserMenu
              user={user}
              onNavigate={navigateTo}
              onSignOut={handleSignOut}
            />
          </div>
        </aside>

        <div className="lg:pl-72">
          <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 lg:hidden">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open dashboard menu"
            >
              <Menu />
            </Button>
            <span className="font-bold text-slate-950">FixMate</span>
            <Avatar size="sm">
              <AvatarImage src={user.image || undefined} alt={user.name} />
              <AvatarFallback>{getInitial(user.name)}</AvatarFallback>
            </Avatar>
          </header>
          <main>{children}</main>
        </div>
      </div>
    </dashboardUserContext.Provider>
  );
}

type UserMenuProps = {
  user: DashboardUser;
  onNavigate: (href: string) => void;
  onSignOut: () => Promise<void>;
};

function UserMenu({ user, onNavigate, onSignOut }: UserMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex w-full items-center gap-3 rounded-xl p-2 text-left hover:bg-slate-50">
        <Avatar>
          <AvatarImage src={user.image || undefined} alt={user.name} />
          <AvatarFallback>{getInitial(user.name)}</AvatarFallback>
        </Avatar>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold text-slate-950">
            {user.name}
          </span>
          <span className="block truncate text-xs text-slate-500">
            {user.email}
          </span>
        </span>
        <Settings className="size-4 text-slate-400" aria-hidden="true" />
      </DropdownMenuTrigger>

      <DropdownMenuContent side="top" align="start" className="w-60">
        <div className="px-2 py-2 text-xs text-slate-500">
          {getRoleLabel(user.role)}
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => onNavigate("/")}>
          <Home />
          Go to homepage
        </DropdownMenuItem>
        <DropdownMenuItem variant="destructive" onClick={onSignOut}>
          <LogOut />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
