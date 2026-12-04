"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useEffect, useState } from "react";
import { Globe2, LoaderCircle, Wrench } from "lucide-react";

import { LoadingState } from "@/components/shared/loading-state";
import { Button } from "@/components/ui/button";
import { signIn, useSession } from "@/lib/auth-client";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";

function dashboardForRole(role: unknown) {
  if (role === "technician") return "/dashboard/technician";
  if (role === "admin") return "/dashboard/admin";
  return "/dashboard/customer";
}

function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, isPending } = useSession();
  const [isLoading, setIsLoading] = useState(false);
  const redirectPath = searchParams.get("redirect") || "";

  // A signed-in user should never see the sign-in form again.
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
    const email = String(values.email ?? "");
    const password = String(values.password ?? "");
    setIsLoading(true);
    try {
      const result = await signIn.email({ email, password, callbackURL: redirectPath || "/" });
      if (result.error) throw new Error(result.error.message || "Unable to sign in.");
      toast.add({ title: "Welcome back", description: "You are signed in successfully.", type: "success" });
      const userWithRole = result.data?.user as { role?: string } | undefined;
      router.push(redirectPath || dashboardForRole(userWithRole?.role));
    } catch (error) {
      toast.add({ title: "Sign in failed", description: error instanceof Error ? error.message : "Please try again.", type: "error" });
    } finally {
      setIsLoading(false);
    }
  }

  async function handleGoogleSignIn() {
    setIsLoading(true);
    try {
      const result = await signIn.social({ provider: "google", callbackURL: redirectPath || "/dashboard/customer" });
      if (result.error) throw new Error(result.error.message || "Google sign in failed.");
    } catch (error) {
      toast.add({ title: "Google sign in failed", description: error instanceof Error ? error.message : "Please try again.", type: "error" });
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
        <div className="mb-8 text-center"><span className="mx-auto flex size-11 items-center justify-center rounded-xl bg-teal-800 text-white"><Wrench className="size-5" aria-hidden="true" /></span><h1 className="mt-5 text-2xl font-bold text-slate-950">Welcome back</h1><p className="mt-2 text-sm text-slate-600">Sign in to continue with FixMate.</p></div>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <label className="block text-sm font-medium text-slate-700" htmlFor="signin-email">Email<Input id="signin-email" name="email" className="mt-2 h-10" type="email" required /></label>
          <label className="block text-sm font-medium text-slate-700" htmlFor="signin-password">Password<Input id="signin-password" name="password" className="mt-2 h-10" type="password" required /></label>
          <Button className="h-10 w-full bg-teal-800 hover:bg-teal-700" disabled={isLoading} type="submit">{isLoading ? <LoaderCircle className="animate-spin" /> : "Sign in"}</Button>
        </form>
        <div className="my-5 flex items-center gap-3 text-xs text-slate-400"><span className="h-px flex-1 bg-slate-200" />OR<span className="h-px flex-1 bg-slate-200" /></div>
        <Button variant="outline" className="h-10 w-full" disabled={isLoading} type="button" onClick={handleGoogleSignIn}><Globe2 />Continue with Google</Button>
        <p className="mt-6 text-center text-sm text-slate-600">New to FixMate? <Link className="font-semibold text-teal-800 hover:underline" href={`/sign-up${redirectPath ? `?redirect=${encodeURIComponent(redirectPath)}` : ""}`}>Create an account</Link></p>
      </section>
      )}
    </main>
  );
}

export default function SignInPage() {
  return <Suspense fallback={<div className="min-h-[calc(100vh-4rem)] bg-slate-50" />}><SignInForm /></Suspense>;
}
