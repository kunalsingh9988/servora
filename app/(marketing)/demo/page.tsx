import type { Metadata } from "next";
import Link from "next/link";
import {
  BellRing,
  Building2,
  ChefHat,
  LayoutDashboard,
  QrCode,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DemoSetup } from "@/components/marketing/demo-setup";
import { DEMO_QR_TOKEN } from "@/lib/constants";

export const metadata: Metadata = { title: "Demo" };

const paths = [
  {
    href: `/q/${DEMO_QR_TOKEN}`,
    icon: QrCode,
    title: "Guest flow",
    desc: "Simulate scanning Table 5's QR at Brew & Bloom Café: menu, customize, cart, checkout, tracking, bill, receipt.",
  },
  {
    href: "/kitchen",
    icon: ChefHat,
    title: "Kitchen display",
    desc: "Live ticket board across statuses with timers and acknowledge actions.",
  },
  {
    href: "/staff/tables",
    icon: BellRing,
    title: "Waiter panel",
    desc: "Floor map, guest requests, ready orders and bills.",
  },
  {
    href: "/merchant/overview",
    icon: LayoutDashboard,
    title: "Merchant dashboard",
    desc: "Owner view: today's sales, orders, menu, QR, staff, reports, subscription.",
  },
  {
    href: "/admin/overview",
    icon: Building2,
    title: "Platform admin",
    desc: "Tenants, pilot entitlements, plans, support, audit and health.",
  },
];

export default function DemoPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 md:px-12 py-14">
      <Badge variant="secondary">Interactive demo — sample data</Badge>
      <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
        Walk the whole system
      </h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">
        This preview renders the full Servora interface against a fictional
        café in Bhilai. Orders, payments and staff actions are demonstrations —
        nothing is charged or sent.
      </p>

      <div className="relative mt-2 rounded-[2rem] bg-gradient-to-br from-brand-tint via-background to-brand-lavender/25 p-3 sm:p-6">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[2rem] bg-[radial-gradient(ellipse_at_top_right,rgba(161,149,251,0.25),transparent_60%)]"
        />
        <div className="relative">
          <DemoSetup />
        </div>
      </div>

      <p className="mt-10 text-sm font-semibold uppercase tracking-widest text-muted-foreground">
        Or explore every interface
      </p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {paths.map((p) => (
          <Link key={p.href} href={p.href}>
            <Card className="h-full transition-shadow hover:shadow-md">
              <CardContent className="flex gap-4 p-5">
                <p.icon className="mt-0.5 h-6 w-6 shrink-0 text-primary dark:text-brand-lavender" />
                <div>
                  <p className="font-display text-base font-bold">{p.title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{p.desc}</p>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <div className="mt-10 rounded-xl border bg-muted/40 p-6 text-sm text-muted-foreground">
        <p className="font-semibold text-foreground">About this demo</p>
        <ul className="mt-2 space-y-1.5">
          <li>· Guest ordering needs an active table session — the demo QR resolves to Table 5.</li>
          <li>· Online payment is shown disabled; pay-at-counter is the default pilot method.</li>
          <li>· The revoked QR token <code className="rounded bg-muted px-1">svqr_demoRevoked01</code> shows the failure state.</li>
        </ul>
      </div>
    </div>
  );
}
