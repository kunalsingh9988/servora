"use client";

import Link from "next/link";
import {
  CircleAlert,
  CreditCard,
  LayoutGrid,
  QrCode,
  ReceiptText,
  Sparkles,
  TrendingUp,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { useAuthIdentity } from "@/lib/use-auth-identity";
import { ProductTour, TourReplayButton } from "@/components/ops/product-tour";

const zeroKpis = [
  { label: "Captured today", value: "₹0", icon: CreditCard, sub: "verified payments only" },
  { label: "Orders today", value: "0", icon: ReceiptText, sub: "0 tables active" },
  { label: "Pending / failed", value: "₹0", icon: CircleAlert, sub: "0 failed attempts" },
  { label: "Avg. order value", value: "—", icon: TrendingUp, sub: "accepted orders" },
];

const nextSteps = [
  { href: "/merchant/onboarding", icon: UtensilsCrossed, t: "Finish setup", d: "Tables, menu and photos — then QRs generate" },
  { href: "/merchant/qr", icon: QrCode, t: "Print QR codes", d: "One per table — place them on the floor" },
  { href: "/merchant/staff", icon: Users, t: "Invite your team", d: "Manager, kitchen and waiter roles" },
  { href: "/merchant/qr", icon: LayoutGrid, t: "Place a test order", d: "Scan a QR and walk the guest flow" },
];

export function WorkspaceWelcome() {
  const identity = useAuthIdentity();
  const name = identity?.businessName ?? "Your restaurant";

  return (
    <>
      <Card className="border-primary/30 bg-brand-tint/40">
        <CardContent className="flex items-start gap-3 p-5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Sparkles className="h-5 w-5" />
          </span>
          <div>
            <p className="font-display text-lg font-bold">
              {name} is set up — nothing has happened yet
            </p>
            <p className="mt-0.5 text-sm text-muted-foreground">
              This is your real workspace state: no orders, no sales, no
              requests. Once guests start ordering, every figure on this page
              fills in — the sample café&apos;s numbers are never shown as
              yours.
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="stagger-rise mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {zeroKpis.map((s) => (
          <Card key={s.label}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-muted-foreground">
                  {s.label}
                </p>
                <s.icon className="h-4 w-4 text-muted-foreground/60" />
              </div>
              <p className="mt-2 font-display text-2xl font-bold tabular-nums">
                {s.value}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">{s.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <ProductTour />
      <div className="mt-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-lg font-bold">Get your first order in</h2>
          <TourReplayButton />
        </div>
        <div className="stagger-rise mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {nextSteps.map((a) => (
            <Link key={a.t} href={a.href}>
              <Card className="h-full transition-shadow hover:shadow-md">
                <CardContent className="flex items-center gap-3 p-4">
                  <a.icon className="h-5 w-5 shrink-0 text-primary dark:text-brand-lavender" />
                  <div>
                    <p className="text-sm font-semibold">{a.t}</p>
                    <p className="text-xs text-muted-foreground">{a.d}</p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
