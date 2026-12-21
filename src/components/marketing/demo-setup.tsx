"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { ArrowRight, Building2, RotateCcw, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useMerchantProfile } from "@/components/merchant/profile-store";
import { useWorkspace, useLiveOrders, useGuestSession } from "@/components/merchant/workspace-store";
import { useProfileHydrated } from "@/components/merchant/use-profile-hydrated";

const fields = [
  { key: "ownerName", label: "Your name", placeholder: "e.g. Priya Sharma", autoComplete: "name" },
  { key: "email", label: "Work email", placeholder: "you@restaurant.in", autoComplete: "email", type: "email" },
  { key: "businessName", label: "Restaurant / café name", placeholder: "e.g. Nirvana Café", autoComplete: "organization" },
  { key: "outletName", label: "Outlet / branch", placeholder: "e.g. Civil Lines", autoComplete: "off" },
  { key: "city", label: "City", placeholder: "e.g. Bhilai", autoComplete: "address-level2" },
] as const;

export function DemoSetup() {
  const router = useRouter();
  const profile = useMerchantProfile((s) => s.profile);
  const setProfile = useMerchantProfile((s) => s.setProfile);
  const resetProfile = useMerchantProfile((s) => s.resetProfile);
  const hydrated = useProfileHydrated();
  const [form, setForm] = useState({
    ownerName: "",
    email: "",
    businessName: "",
    outletName: "",
    city: "",
  });

  const valid =
    form.ownerName.trim() &&
    form.businessName.trim() &&
    form.outletName.trim() &&
    form.city.trim() &&
    /.+@.+\..+/.test(form.email);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid) {
      toast.error("Fill in every field to create your workspace");
      return;
    }
    setProfile({
      ownerName: form.ownerName.trim(),
      email: form.email.trim(),
      businessName: form.businessName.trim(),
      outletName: form.outletName.trim(),
      city: form.city.trim(),
      createdAt: new Date().toISOString(),
    });
    toast.success(`Welcome aboard, ${form.businessName.trim()} (demo)`);
    router.push("/merchant/onboarding");
  }

  if (!hydrated) {
    return (
      <Card className="mt-8">
        <CardContent className="p-6">
          <div className="h-5 w-56 animate-pulse rounded bg-muted" />
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-10 animate-pulse rounded-lg bg-muted" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (profile) {
    return (
      <Card className="mt-8 border-primary/30 bg-brand-tint/40">
        <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Store className="h-5 w-5" />
            </span>
            <div>
              <p className="flex items-center gap-2 font-display text-base font-bold">
                {profile.businessName}
                <Badge variant="brand" className="text-[10px]">
                  your workspace
                </Badge>
              </p>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {profile.outletName} · {profile.city} · {profile.ownerName} ·{" "}
                {profile.email}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button asChild>
              <Link href="/merchant/overview">
                Open dashboard <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/merchant/onboarding">Launch checklist</Link>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Reset demo workspace"
              onClick={() => {
                resetProfile();
                useWorkspace.getState().resetWorkspace();
                useLiveOrders.getState().clearAll();
                useGuestSession.getState().setTable(null, null);
                localStorage.removeItem("servora-guest-session");
                toast.success("Demo workspace reset");
              }}
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
          </div>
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
              Create your demo workspace
            </p>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Your restaurant&apos;s name and outlet will appear across the
              merchant dashboard, kitchen, staff and onboarding screens.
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
          <div className="flex items-end sm:col-span-2">
            <Button type="submit" size="lg" className="w-full sm:w-auto">
              Create workspace &amp; start onboarding
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
