"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  ChefHat,
  CircleCheck,
  Lock,
  Mail,
  MapPin,
  Phone,
  Rocket,
  Sparkles,
  Store,
  User,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useSession } from "@/lib/use-session";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LogoMark } from "@/components/brand/logo";
import { cn } from "@/lib/utils";

const inputCls =
  "h-12 rounded-xl border-border/70 bg-muted/30 px-4 text-[15px] placeholder:text-muted-foreground/45 focus-visible:border-primary/60 focus-visible:bg-card";

const plans = [
  {
    slug: "pilot",
    name: "Pilot",
    icon: Rocket,
    scale: "15 service points · 1 outlet",
    includes: null,
    features: ["QR ordering", "KDS + waiter panel", "Pay-at-counter", "Basic analytics"],
  },
  {
    slug: "starter",
    name: "Starter",
    icon: ChefHat,
    scale: "25 service points · 2 outlets",
    includes: "Everything in Pilot, plus…",
    features: ["Online payments", "Menu options & variants", "Staff roles"],
    popular: true,
  },
  {
    slug: "growth",
    name: "Growth",
    icon: Sparkles,
    scale: "60 service points · 5 outlets",
    includes: "Everything in Starter, plus…",
    features: ["Multi-outlet reports", "Priority support", "Dedicated onboarding"],
  },
] as const;

const steps = [
  { title: "Tell us about your restaurant", sub: "The basics — you can always change these later." },
  { title: "How can we reach you?", sub: "Your contact details stay private — no spam, ever." },
  { title: "Pick the plan that fits", sub: "Every plan is free during the pilot — switch anytime." },
  { title: "Secure your account", sub: "Last step — set a password and your workspace is ready." },
];

type Form = {
  businessName: string;
  city: string;
  outletName: string;
  ownerName: string;
  phone: string;
  email: string;
  password: string;
  confirm: string;
  plan: string;
};

/**
 * Signup as a guided wizard: restaurant → contact → plan → password.
 * Account creation happens once at the final step — everything before it
 * is collected locally and passed through as auth metadata, which the
 * first sign-in provisions into tenant rows (see provision.ts).
 */
export function DemoSetup() {
  const router = useRouter();
  const session = useSession();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<Form>({
    businessName: "",
    city: "",
    outletName: "",
    ownerName: "",
    phone: "",
    email: "",
    password: "",
    confirm: "",
    plan: "starter",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmSent, setConfirmSent] = useState(false);

  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const phoneDigits = form.phone.replace(/[^\d]/g, "").replace(/^91(?=\d{10}$)/, "");
  const stepValid = [
    form.businessName.trim().length > 1 && form.city.trim().length > 1,
    form.ownerName.trim().length > 1 &&
      phoneDigits.length === 10 &&
      /.+@.+\..+/.test(form.email.trim()),
    form.plan.length > 0,
    form.password.length >= 8 && form.password === form.confirm,
  ][step];

  async function submit() {
    setLoading(true);
    setError(null);
    const supabase = createClient();
    const phone = `+91${phoneDigits}`;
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
          phone,
          plan: form.plan,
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
      router.push("/merchant/onboarding");
      router.refresh();
      return;
    }
    setConfirmSent(true);
    setLoading(false);
  }

  function advance(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!stepValid) return;
    if (step < 3) setStep(step + 1);
    else void submit();
  }

  if (session) {
    return (
      <Card className="border-primary/30 bg-primary/5">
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
      <Card className="rounded-3xl border-success/30 bg-success/5 shadow-lg">
        <CardContent className="flex flex-col items-center gap-3 p-10 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-success/15 text-success">
            <CircleCheck className="h-7 w-7" />
          </span>
          <p className="font-display text-xl font-bold">Check your inbox</p>
          <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
            We sent a verification link to <strong className="text-foreground">{form.email}</strong>.
            Click it, and your workspace setup begins — tables, menu, QR codes.
          </p>
          <Button asChild className="mt-3 rounded-full px-6">
            <Link href="/login">
              Go to sign in <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden rounded-3xl border-border/60 shadow-xl shadow-primary/[0.08]">
      <CardContent className="p-0">
        {/* brand row + progress — the wizard chrome */}
        <div className="px-7 pt-7 sm:px-10">
          <div className="flex items-center gap-2.5">
            <LogoMark variant="light" className="h-7" />
          </div>
          <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-gradient-to-r from-brand-indigo to-brand-lavender transition-all duration-500 ease-out"
              style={{ width: `${((step + 1) / 4) * 100}%` }}
            />
          </div>
          <p className="mt-2.5 text-xs font-medium tracking-wide text-muted-foreground">
            Step {step + 1} of 4
          </p>
        </div>

        <form onSubmit={advance} className="px-7 pb-8 pt-5 sm:px-10">
          <h3 className="font-display text-2xl font-extrabold tracking-tight sm:text-[1.7rem]">
            {steps[step].title}
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            {steps[step].sub}
          </p>

          {/* ── step 1 · restaurant ── */}
          {step === 0 && (
            <div className="mt-7 grid gap-5">
              <div className="space-y-2">
                <Label htmlFor="ws-biz" className="flex items-center gap-1.5 text-[13px] font-semibold">
                  <Store className="h-3.5 w-3.5 text-primary/70" />
                  Restaurant / café name
                </Label>
                <Input
                  id="ws-biz"
                  className={inputCls}
                  placeholder="e.g. Nirvana Café"
                  autoComplete="organization"
                  value={form.businessName}
                  onChange={set("businessName")}
                  autoFocus
                />
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="ws-city" className="flex items-center gap-1.5 text-[13px] font-semibold">
                    <MapPin className="h-3.5 w-3.5 text-primary/70" />
                    City
                  </Label>
                  <Input
                    id="ws-city"
                    className={inputCls}
                    placeholder="e.g. Bhilai"
                    autoComplete="address-level2"
                    value={form.city}
                    onChange={set("city")}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ws-outlet" className="flex items-center gap-1.5 text-[13px] font-semibold">
                    <Building2 className="h-3.5 w-3.5 text-primary/70" />
                    Outlet / branch
                    <span className="ml-1 rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                      optional
                    </span>
                  </Label>
                  <Input
                    id="ws-outlet"
                    className={inputCls}
                    placeholder="e.g. Civil Lines"
                    value={form.outletName}
                    onChange={set("outletName")}
                  />
                </div>
              </div>
            </div>
          )}

          {/* ── step 2 · contact ── */}
          {step === 1 && (
            <div className="mt-7 grid gap-5">
              <div className="space-y-2">
                <Label htmlFor="ws-name" className="flex items-center gap-1.5 text-[13px] font-semibold">
                  <User className="h-3.5 w-3.5 text-primary/70" />
                  Your name
                </Label>
                <Input
                  id="ws-name"
                  className={inputCls}
                  placeholder="e.g. Priya Sharma"
                  autoComplete="name"
                  value={form.ownerName}
                  onChange={set("ownerName")}
                  autoFocus
                />
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="ws-phone" className="flex items-center gap-1.5 text-[13px] font-semibold">
                    <Phone className="h-3.5 w-3.5 text-primary/70" />
                    Phone
                  </Label>
                  <div className="relative">
                    <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-[15px] text-muted-foreground/70">
                      +91
                    </span>
                    <Input
                      id="ws-phone"
                      type="tel"
                      inputMode="numeric"
                      className={cn(inputCls, "pl-13")}
                      style={{ paddingLeft: "3.25rem" }}
                      placeholder="98271 00000"
                      autoComplete="tel-national"
                      value={form.phone}
                      onChange={set("phone")}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ws-email" className="flex items-center gap-1.5 text-[13px] font-semibold">
                    <Mail className="h-3.5 w-3.5 text-primary/70" />
                    Work email
                  </Label>
                  <Input
                    id="ws-email"
                    type="email"
                    className={inputCls}
                    placeholder="you@restaurant.in"
                    autoComplete="email"
                    value={form.email}
                    onChange={set("email")}
                  />
                </div>
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground/80">
                This email becomes your sign-in. The phone number helps us reach
                you during pilot onboarding — it&apos;s stored with your workspace.
              </p>
            </div>
          )}

          {/* ── step 3 · plan ── */}
          {step === 2 && (
            <div className="mt-7 grid gap-4 sm:grid-cols-3">
              {plans.map((p) => {
                const active = form.plan === p.slug;
                return (
                  <button
                    key={p.slug}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, plan: p.slug }))}
                    aria-pressed={active}
                    className={cn(
                      "group relative flex flex-col rounded-2xl border-2 bg-card text-left transition-all duration-200",
                      active
                        ? "border-primary shadow-xl shadow-primary/15"
                        : "border-border/60 hover:border-primary/35 hover:shadow-lg hover:shadow-primary/[0.07]",
                    )}
                  >
                    {"popular" in p && p.popular && (
                      <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-ink px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-ink-foreground shadow-md">
                        Most popular
                      </span>
                    )}
                    <div className="p-5 pb-4">
                      <p className="text-sm font-semibold text-foreground/90">{p.name}</p>
                      <p className="mt-2 flex items-baseline gap-1.5">
                        <span className="font-display text-[2rem] font-extrabold leading-none tracking-tight">
                          Free
                        </span>
                        <span className="text-xs text-muted-foreground">during pilot</span>
                      </p>
                      <span
                        className={cn(
                          "mt-4 flex h-10 w-full items-center justify-center gap-1.5 rounded-lg text-sm font-semibold transition-all",
                          active
                            ? "bg-primary text-primary-foreground shadow-md shadow-primary/25"
                            : "bg-muted text-foreground/80 group-hover:bg-muted/70",
                        )}
                      >
                        {active && <Check className="h-4 w-4" strokeWidth={3} />}
                        {active ? "Selected" : "Select"}
                      </span>
                    </div>
                    <div className="border-t border-border/60 p-5 pt-4">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/80">
                        Features
                      </p>
                      {p.includes && (
                        <p className="mt-1 text-xs text-muted-foreground">{p.includes}</p>
                      )}
                      <ul className="mt-3 space-y-2.5">
                        <li className="flex items-start gap-2 text-[13px]">
                          <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                            <Check className="h-2.5 w-2.5" strokeWidth={3.5} />
                          </span>
                          {p.scale}
                        </li>
                        {p.features.map((f) => (
                          <li key={f} className="flex items-start gap-2 text-[13px]">
                            <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                              <Check className="h-2.5 w-2.5" strokeWidth={3.5} />
                            </span>
                            {f}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </button>
                );
              })}
              <p className="text-xs leading-relaxed text-muted-foreground/80 sm:col-span-3">
                Free while in beta — pick what matches your scale; switch anytime.
                Public pricing is announced after the pilot cohort.
              </p>
            </div>
          )}

          {/* ── step 4 · password ── */}
          {step === 3 && (
            <div className="mt-7 grid gap-5">
              <div className="space-y-2">
                <Label htmlFor="ws-pass" className="flex items-center gap-1.5 text-[13px] font-semibold">
                  <Lock className="h-3.5 w-3.5 text-primary/70" />
                  Password
                </Label>
                <Input
                  id="ws-pass"
                  type="password"
                  className={inputCls}
                  placeholder="8+ characters"
                  autoComplete="new-password"
                  value={form.password}
                  onChange={set("password")}
                  autoFocus
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ws-confirm" className="flex items-center gap-1.5 text-[13px] font-semibold">
                  <Lock className="h-3.5 w-3.5 text-primary/70" />
                  Confirm password
                </Label>
                <Input
                  id="ws-confirm"
                  type="password"
                  className={inputCls}
                  placeholder="Type it again"
                  autoComplete="new-password"
                  value={form.confirm}
                  onChange={set("confirm")}
                />
                {form.confirm && form.password !== form.confirm && (
                  <p className="text-xs font-medium text-destructive">Passwords don&apos;t match</p>
                )}
              </div>
              <div className="rounded-xl bg-muted/50 px-4 py-3 text-[13px] leading-relaxed text-muted-foreground">
                Signing up as <strong className="text-foreground">{form.email}</strong> for{" "}
                <strong className="text-foreground">{form.businessName}</strong> ·{" "}
                {plans.find((p) => p.slug === form.plan)?.name} plan
              </div>
            </div>
          )}

          {error && (
            <p className="mt-4 text-sm font-medium text-destructive" role="alert">
              {error}
            </p>
          )}

          {/* wizard nav */}
          <div className="mt-8 flex items-center justify-between">
            {step > 0 ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setError(null);
                  setStep(step - 1);
                }}
                className="h-11 rounded-full border-border/70 px-5 text-sm font-semibold"
              >
                <ArrowLeft className="h-4 w-4" /> Back
              </Button>
            ) : (
              <span />
            )}
            <Button
              type="submit"
              disabled={!stepValid || loading}
              className="h-11 rounded-full bg-primary px-6 text-sm font-semibold shadow-md shadow-primary/25 transition-all hover:bg-primary/90 active:scale-[0.98] disabled:opacity-45"
            >
              {loading
                ? "Creating your workspace…"
                : step === 3
                  ? "Create workspace"
                  : "Continue"}
              {!loading && <ArrowRight className="h-4 w-4" />}
            </Button>
          </div>

          {step < 3 && (
            <p className="mt-5 text-center text-[13px] text-muted-foreground">
              Already have an account?{" "}
              <Link href="/login" className="font-semibold text-primary hover:underline">
                Sign in
              </Link>
            </p>
          )}
        </form>
      </CardContent>
    </Card>
  );
}
