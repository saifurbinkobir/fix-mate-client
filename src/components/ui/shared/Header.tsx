"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Home, LogOut, Menu, X } from "lucide-react";

import BrandLogo from "@/components/layout/brand-logo";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { signOut, useSession } from "@/lib/auth-client";
import { clearAuthToken } from "@/lib/auth-fetch";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "About", href: "/about" },
];

function isActiveLink(href: string, pathname: string) {
  if (href.includes("#")) return false;
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function dashboardForRole(role?: string) {
  if (role === "admin") return "/dashboard/admin";
  if (role === "technician") return "/dashboard/technician";
  return "/dashboard/customer";
}

function getInitial(name?: string) {
  return name?.trim().charAt(0).toUpperCase() || "U";
}

type HeaderUser = {
  name?: string;
  email?: string;
  image?: string | null;
  role?: string;
};

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { data: session, isPending } = useSession();
  const user = session?.user as HeaderUser | undefined;

  function closeMenu() {
    setIsMenuOpen(false);
  }

  async function handleSignOut() {
    await signOut();
    // Drop the cached JWT too, so a later sign-in always gets a new one.
    clearAuthToken();
    toast.add({
      title: "Signed out",
      description: "You have been signed out of FixMate.",
      type: "success",
    });
    closeMenu();
    router.push("/");
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <BrandLogo />

        <nav aria-label="Main navigation" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {navLinks.map((link) => {
              const active = isActiveLink(link.href, pathname);

              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "rounded-md px-3 py-2 text-sm font-medium transition-colors",
                      active
                        ? "bg-slate-100 text-slate-950"
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-950"
                    )}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {isPending ? (
            <div className="size-9 animate-pulse rounded-full bg-slate-100" />
          ) : user ? (
            <ProfileMenu user={user} onSignOut={handleSignOut} />
          ) : (
            <>
              <Link
                href="/sign-in"
                className={cn(buttonVariants({ variant: "ghost", size: "lg" }))}
              >
                Sign In
              </Link>
              <Link
                href="/sign-up"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "bg-teal-800 text-white hover:bg-teal-700"
                )}
              >
                Sign Up
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setIsMenuOpen((open) => !open)}
          className="inline-flex size-10 items-center justify-center rounded-md text-slate-700 hover:bg-slate-100 md:hidden"
          aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-menu"
        >
          {isMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {isMenuOpen && (
        <div id="mobile-menu" className="border-t border-slate-200 md:hidden">
          <nav aria-label="Mobile navigation" className="space-y-1 px-4 py-3 sm:px-6">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={closeMenu}
                className={cn(
                  "block rounded-md px-3 py-2 text-sm font-medium",
                  isActiveLink(link.href, pathname)
                    ? "bg-slate-100 text-slate-950"
                    : "text-slate-600 hover:bg-slate-50"
                )}
              >
                {link.label}
              </Link>
            ))}

            <div className="mt-3 border-t border-slate-200 pt-3">
              {isPending ? (
                <div className="h-10 animate-pulse rounded-lg bg-slate-100" />
              ) : user ? (
                <ProfileMenu user={user} onSignOut={handleSignOut} mobile />
              ) : (
                <div className="flex flex-col gap-2">
                  <Link
                    href="/sign-in"
                    onClick={closeMenu}
                    className={cn(
                      buttonVariants({ variant: "outline", size: "lg" }),
                      "w-full"
                    )}
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/sign-up"
                    onClick={closeMenu}
                    className={cn(
                      buttonVariants({ size: "lg" }),
                      "w-full bg-teal-800 text-white hover:bg-teal-700"
                    )}
                  >
                    Sign Up
                  </Link>
                </div>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

type ProfileMenuProps = {
  user: HeaderUser;
  onSignOut: () => Promise<void>;
  mobile?: boolean;
};

function ProfileMenu({ user, onSignOut, mobile = false }: ProfileMenuProps) {
  const router = useRouter();
  const roleLabel = user.role === "admin" ? "Admin" : user.role === "technician" ? "Technician" : "Customer";

  function navigate(href: string) {
    router.push(href);
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(
          "flex items-center gap-3 rounded-xl p-1.5 text-left hover:bg-slate-50",
          mobile && "w-full border border-slate-200 p-3"
        )}
      >
        <Avatar>
          <AvatarImage src={user.image || undefined} alt={user.name || "User avatar"} />
          <AvatarFallback>{getInitial(user.name)}</AvatarFallback>
        </Avatar>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold text-slate-950">
            {user.name}
          </span>
          <span className="block truncate text-xs text-slate-500">
            {roleLabel}
          </span>
        </span>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-60">
        <div className="px-2 py-2">
          <p className="truncate text-sm font-semibold text-slate-950">{user.name}</p>
          <p className="truncate text-xs text-slate-500">{user.email}</p>
          <span className="mt-2 inline-flex rounded-full bg-teal-50 px-2 py-1 text-xs font-medium text-teal-800">
            {roleLabel}
          </span>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => navigate(dashboardForRole(user.role))}>
          <Home />
          Dashboard
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => navigate("/dashboard/profile")}>
          Update Profile
        </DropdownMenuItem>
        <DropdownMenuItem variant="destructive" onClick={onSignOut}>
          <LogOut />
          Sign Out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
