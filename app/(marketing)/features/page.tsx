import type { Metadata } from "next";
import Link from "next/link";
import {
  BellRing,
  ChefHat,
  CreditCard,
  FileText,
  Globe,
  LayoutDashboard,
  Lock,
  QrCode,
  Receipt,
  Timer,
  UtensilsCrossed,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = { title: "Features" };

const sections = [
  {
    title: "Guest experience",
    points: [
      { icon: QrCode, t: "Stable QR codes", d: "One printed code per table. Rotate or revoke without reprinting menus." },
      { icon: Globe, t: "No app, no account", d: "Mobile web menu in English & Hindi. Guests order as guests." },
      { icon: Receipt, t: "Consolidated bill", d: "Every order round lands on one table bill — paid rounds are never double-charged." },
      { icon: BellRing, t: "Service requests", d: "Call a waiter, ask for water or the bill — routed to the right staff." },
    ],
  },
  {
    title: "Operations",
    points: [
      { icon: ChefHat, t: "Kitchen display (KDS)", d: "Accept, prepare, mark ready — large type, timers, reconnect-safe." },
      { icon: Users, t: "Role-based panels", d: "Owner, manager, kitchen, waiter and admin see only what they should." },
      { icon: Timer, t: "Sessions per table", d: "Staff open and close service sessions; QR alone never authorizes ordering." },
      { icon: UtensilsCrossed, t: "Menu control", d: "Draft vs published, sold-out switches, variants, add-ons, veg/egg/non-veg." },
    ],
  },
  {
    title: "Money & trust",
    points: [
      { icon: CreditCard, t: "Your payment provider", d: "Online UPI/cards settle to the merchant's own account — never pooled through Servora." },
      { icon: FileText, t: "Receipts & audit", d: "Itemized receipts, refund caps, and an append-only audit trail." },
      { icon: Lock, t: "Tenant isolation", d: "Row-level security and server authorization keep every business separate." },
      { icon: LayoutDashboard, t: "Analytics", d: "Sales, acceptance latency, top items, payment success — scoped to your outlets." },
    ],
  },
];

export default function FeaturesPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 md:px-12 py-14">
      <Badge variant="secondary">Feature overview</Badge>
      <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
        Everything between the QR and the receipt
      </h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">
        Servora is scoped for a ten-merchant pilot. These are the P0
        capabilities — each designed to work end-to-end on one system, not a
        patchwork of integrations.
      </p>

      {sections.map((s) => (
        <section key={s.title} className="mt-12">
          <h2 className="font-display text-xl font-bold">{s.title}</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {s.points.map((p) => (
              <Card key={p.t}>
                <CardContent className="flex gap-4 p-5">
                  <p.icon className="mt-0.5 h-5 w-5 shrink-0 text-primary dark:text-brand-lavender" />
                  <div>
                    <p className="font-display text-sm font-bold">{p.t}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{p.d}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      ))}

      <div className="mt-12 flex flex-wrap gap-3">
        <Button asChild>
          <Link href="/demo">See it working</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/pricing">Pilot pricing</Link>
        </Button>
      </div>
    </div>
  );
}
