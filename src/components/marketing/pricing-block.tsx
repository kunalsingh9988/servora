"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { cn } from "@/lib/utils";

const plans = [
  {
    name: "Starter",
    tag: "Best for single cafés",
    monthly: 1999,
    yearly: 1599,
    cta: { href: "/demo", label: "Get started" },
    popular: false,
    features: [
      "1 outlet · up to 15 tables",
      "QR menu + guest ordering",
      "Live kitchen display",
      "Counter payments & billing",
      "Daily sales report",
      "Email support",
    ],
  },
  {
    name: "Growth",
    tag: "Best for busy restaurants",
    monthly: 3999,
    yearly: 3199,
    cta: { href: "/demo", label: "Get started" },
    popular: true,
    features: [
      "Up to 3 outlets · unlimited tables",
      "Everything in Starter",
      "UPI & card payments online",
      "Waiter panel + requests",
      "Advanced reports & item analytics",
      "Staff roles & audit log",
      "Priority support",
    ],
  },
  {
    name: "Enterprise",
    tag: "Chains & franchises",
    monthly: null,
    yearly: null,
    cta: { href: "/contact", label: "Contact sales" },
    popular: false,
    features: [
      "Unlimited outlets & brands",
      "Dedicated success manager",
      "Custom integrations & API access",
      "SLA-backed uptime",
      "Onboarding & staff training",
    ],
  },
];

export function PricingBlock() {
  const [yearly, setYearly] = useState(false);

  return (
    <div>
      {/* toggle */}
      <div className="mt-8 flex justify-center">
        <div className="flex items-center rounded-full border bg-secondary p-1">
          {(["Monthly", "Yearly"] as const).map((m) => {
            const isY = m === "Yearly";
            const active = isY === yearly;
            return (
              <button
                key={m}
                onClick={() => setYearly(isY)}
                className={cn(
                  "flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition-all",
                  active
                    ? "bg-ink text-ink-foreground shadow"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {m}
                {isY && (
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[10px] font-bold",
                      active
                        ? "bg-brand-lavender text-ink"
                        : "bg-brand-tint text-brand-tint-foreground",
                    )}
                  >
                    −20%
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-10 grid items-stretch gap-5 md:grid-cols-3">
        {plans.map((p) => (
          <div
            key={p.name}
            className={cn(
              "relative flex flex-col rounded-3xl border bg-card p-7 transition-shadow",
              p.popular
                ? "border-primary shadow-[0_20px_60px_-20px_rgb(27_8_155/0.4)] md:-my-3 md:py-10"
                : "shadow-sm",
            )}
          >
            {p.popular && (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary px-3.5 py-1 text-[11px] font-bold uppercase tracking-wide text-primary-foreground">
                Popular
              </span>
            )}
            <p className="font-display text-lg font-bold">{p.name} plan</p>
            <p className="mt-1 text-sm text-muted-foreground">{p.tag}</p>
            <div className="mt-5 flex items-baseline gap-1.5">
              {p.monthly ? (
                <>
                  <span className="font-display text-5xl font-extrabold tracking-tight">
                    ₹{(yearly ? p.yearly! : p.monthly).toLocaleString("en-IN")}
                  </span>
                  <span className="text-sm text-muted-foreground">/month</span>
                </>
              ) : (
                <span className="font-display text-3xl font-extrabold tracking-tight">
                  Custom
                </span>
              )}
            </div>
            {p.monthly && yearly && (
              <p className="mt-1 text-xs text-success">billed yearly</p>
            )}
            <Link
              href={p.cta.href}
              className={cn(
                "mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-all active:scale-[0.98]",
                p.popular
                  ? "bg-primary text-primary-foreground shadow-md shadow-primary/30 hover:bg-primary/90"
                  : "border bg-secondary hover:bg-secondary/70",
              )}
            >
              {p.cta.label}
            </Link>
            <ul className="mt-7 space-y-3">
              {p.features.map((f) => (
                <li key={f} className="flex items-start gap-2.5 text-sm">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <span className="text-foreground/85">{f}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-sm text-muted-foreground">
        {["14-day free trial", "No hardware required", "Cancel anytime"].map(
          (t) => (
            <span key={t} className="flex items-center gap-2">
              <Check className="h-4 w-4 text-success" />
              {t}
            </span>
          ),
        )}
      </div>
    </div>
  );
}

export function PricingCtaArrow() {
  return <ArrowRight className="h-4 w-4" />;
}
