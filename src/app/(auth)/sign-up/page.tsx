"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useEffect, useState } from "react";
import { LoaderCircle, Wrench } from "lucide-react";

import { LoadingState } from "@/components/shared/loading-state";
import { Button } from "@/components/ui/button";
import { signUp, useSession } from "@/lib/auth-client";
import { toast } from "@/components/ui/toast";

type Role = "customer" | "technician";

function dashboardForRole(role: unknown) {
  if (role === "technician") return "/dashboard/technician";
  if (role === "admin") return "/dashboard/admin";
  return "/dashboard/customer";
}

function getPasswordError(password: string) {
  if (password.length < 6) return "Password must be at least 6 characters.";
  if (!/[A-Z]/.test(password)) return "Password needs at least one uppercase letter.";
  if (!/[a-z]/.test(password)) return "Password needs at least one lowercase letter.";
  return "";
}

function SignUpForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, isPending } = useSession();
  const [passwordError, setPasswordError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const redirectPath = searchParams.get("redirect") || "";

  // A signed-in user should never see the sign-up form again.
  useEffect(() => {
    if (!isPending && session) {
      router.replace(redirectPath || dashboardForRole(session.user.role));
    }
  }, [isPending, session, redirectPath, router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = Object.fromEntries(
      new FormData(event.currentTarget).entries(),
    );
    const name = String(values.name ?? "");
    const email = String(values.email ?? "");
    const password = String(values.password ?? "");
    const role: Role = values.role === "technician" ? "technician" : "customer";
    const validationMessage = getPasswordError(password);
    setPasswordError(validationMessage);
    if (validationMessage) return;
    setIsLoading(true);
    try {
      const result = await signUp.email({ name, email, password, callbackURL: redirectPath || "/", fetchOptions: { body: { role } } });
      if (result.error) throw new Error(result.error.message || "Unable to create your account.");
      toast.add({ title: "Account created", description: "Welcome to FixMate.", type: "success" });
      router.push(redirectPath || dashboardForRole(role));
    } catch (error) {
      toast.add({ title: "Sign up failed", description: error instanceof Error ? error.message : "Please check your details and try again.", type: "error" });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-slate-50 px-4 py-12">
      {isPending ? (
        <div className="w-full max-w-md">
          <LoadingState label="Checking your session..." />
        </div>
      ) : (
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-8 text-center"><span className="mx-auto flex size-11 items-center justify-center rounded-xl bg-teal-800 text-white"><Wrench className="size-5" aria-hidden="true" /></span><h1 className="mt-5 text-2xl font-bold text-slate-950">Create your FixMate account</h1><p className="mt-2 text-sm text-slate-600">Get trusted help for devices and appliances.</p></div>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <label className="block text-sm font-medium text-slate-700" htmlFor="signup-name">Full name<input id="signup-name" name="name" className="mt-2 h-10 w-full rounded-lg border border-slate-300 px-3 outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100" required /></label>
          <label className="block text-sm font-medium text-slate-700" htmlFor="signup-email">Email<input id="signup-email" name="email" className="mt-2 h-10 w-full rounded-lg border border-slate-300 px-3 outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100" type="email" required /></label>
          <label className="block text-sm font-medium text-slate-700" htmlFor="signup-password">Password<input id="signup-password" name="password" className="mt-2 h-10 w-full rounded-lg border border-slate-300 px-3 outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100" type="password" required onInput={(event) => setPasswordError(getPasswordError(event.currentTarget.value))} aria-invalid={Boolean(passwordError)} /></label>
          {passwordError && <p className="-mt-2 text-sm text-red-600">{passwordError}</p>}
          <fieldset><legend className="text-sm font-medium text-slate-700">Choose your role</legend><div className="mt-2 grid grid-cols-2 gap-3">{(["customer", "technician"] as Role[]).map((option) => <label key={option} className="has-[:checked]:border-teal-700 has-[:checked]:bg-teal-50 has-[:checked]:text-teal-900 cursor-pointer rounded-xl border border-slate-200 p-3 text-sm capitalize text-slate-600"><input className="sr-only" type="radio" name="role" value={option} defaultChecked={option === "customer"} />{option}</label>)}</div></fieldset>
          <Button className="h-10 w-full bg-teal-800 hover:bg-teal-700" disabled={isLoading} type="submit">{isLoading ? <LoaderCircle className="animate-spin" /> : "Create account"}</Button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-600">Already have an account? <Link className="font-semibold text-teal-800 hover:underline" href={`/sign-in${redirectPath ? `?redirect=${encodeURIComponent(redirectPath)}` : ""}`}>Sign in</Link></p>
      </section>
      )}
    </main>
  );
}

export default function SignUpPage() {
  return <Suspense fallback={<div className="min-h-[calc(100vh-4rem)] bg-slate-50" />}><SignUpForm /></Suspense>;
}
