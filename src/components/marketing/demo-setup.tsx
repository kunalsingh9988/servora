"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Building2, CircleCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useSession } from "@/lib/use-session";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const fields = [
  { key: "ownerName", label: "Your name", placeholder: "e.g. Priya Sharma", autoComplete: "name" },
  { key: "email", label: "Work email", placeholder: "you@restaurant.in", autoComplete: "email", type: "email" },
  { key: "password", label: "Password", placeholder: "8+ characters", autoComplete: "new-password", type: "password" },
  { key: "businessName", label: "Restaurant / café name", placeholder: "e.g. Nirvana Café", autoComplete: "organization" },
  { key: "outletName", label: "Outlet / branch", placeholder: "e.g. Civil Lines", autoComplete: "off" },
  { key: "city", label: "City", placeholder: "e.g. Bhilai", autoComplete: "address-level2" },
] as const;

/**
 * Real signup: creates the Supabase auth account with the restaurant details
 * in user metadata — the first sign-in provisions the tenant, outlet and
 * membership from it (see provision.ts).
 */
export function DemoSetup() {
  const router = useRouter();
  const session = useSession();
  const [form, setForm] = useState({
    ownerName: "",
    email: "",
    password: "",
    businessName: "",
    outletName: "",
    city: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmSent, setConfirmSent] = useState(false);

  const valid =
    form.ownerName.trim() &&
    form.businessName.trim() &&
    form.outletName.trim() &&
    form.city.trim() &&
    form.password.length >= 8 &&
    /.+@.+\..+/.test(form.email);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid) {
      setError("Fill in every field — password needs at least 8 characters");
      return;
    }
    setLoading(true);
    setError(null);
    const supabase = createClient();
    const { data, error: err } = await supabase.auth.signUp({
      email: form.email.trim(),
      password: form.password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
        data: {
          owner_name: form.ownerName.trim(),
          business_name: form.businessName.trim(),
          outlet_name: form.outletName.trim(),
          city: form.city.trim(),
        },
      },
    });
    if (err) {
      setLoading(false);
      setError(
        err.message.includes("already registered")
          ? "That email already has an account — sign in instead"
          : "Couldn't create the account — try again",
      );
      return;
    }
    if (data.session) {
      // email confirmation disabled — straight in
      router.push("/merchant/onboarding");
      router.refresh();
      return;
    }
    setConfirmSent(true);
    setLoading(false);
  }

  if (session) {
    return (
      <Card className="mt-8 border-primary/30 bg-primary/5">
        <CardContent className="flex flex-col items-center gap-3 p-8 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/15 text-primary">
            <Building2 className="h-6 w-6" />
          </span>
          <p className="font-display text-lg font-bold">
            You&apos;re already signed in
          </p>
          <p className="max-w-sm text-sm text-muted-foreground">
            {session.user.email} — your workspace is ready whenever you are.
          </p>
          <Button asChild className="mt-2">
            <Link href="/merchant/overview">
              Open your dashboard <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (confirmSent) {
    return (
      <Card className="mt-8 border-success/30 bg-success/5">
        <CardContent className="flex flex-col items-center gap-3 p-8 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-success/15 text-success">
            <CircleCheck className="h-6 w-6" />
          </span>
          <p className="font-display text-lg font-bold">Check your inbox</p>
          <p className="max-w-sm text-sm text-muted-foreground">
            We sent a verification link to <strong>{form.email}</strong>. Click
            it, sign in, and your workspace setup begins — tables, menu, QR
            codes.
          </p>
          <Button asChild className="mt-2">
            <Link href="/login">
              Go to sign in <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="mt-8">
      <CardContent className="p-6">
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Building2 className="h-5 w-5" />
          </span>
          <div>
            <p className="font-display text-lg font-bold">
              Create your workspace
            </p>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Real account, real data — set up tables, menu and QR codes, then
              order end-to-end. Free while in beta.
            </p>
          </div>
        </div>
        <form onSubmit={submit} className="mt-5 grid gap-4 sm:grid-cols-2">
          {fields.map((f) => (
            <div key={f.key} className="space-y-1.5">
              <Label htmlFor={`demo-${f.key}`}>{f.label}</Label>
              <Input
                id={`demo-${f.key}`}
                type={"type" in f ? f.type : "text"}
                placeholder={f.placeholder}
                autoComplete={f.autoComplete}
                value={form[f.key]}
                onChange={(e) =>
                  setForm((s) => ({ ...s, [f.key]: e.target.value }))
                }
              />
            </div>
          ))}
          {error && (
            <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive sm:col-span-2" role="alert">
              {error}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
            <Button type="submit" size="lg" disabled={loading}>
              {loading ? "Creating account…" : "Create workspace & start onboarding"}
              <ArrowRight className="h-4 w-4" />
            </Button>
            <p className="text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link href="/login" className="font-medium text-primary underline">
                Sign in
              </Link>
            </p>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
