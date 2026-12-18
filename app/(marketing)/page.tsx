import Link from "next/link";
import {
  ArrowRight,
  BellRing,
  ChefHat,
  CreditCard,
  LayoutDashboard,
  QrCode,
  Receipt,
  ScanLine,
  Store,
  UtensilsCrossed,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LogoMark } from "@/components/brand/logo";

const features = [
  {
    icon: QrCode,
    title: "Scan-to-order in seconds",
    body: "Stable table QR codes open the menu instantly — no app, no sign-up, no waiting for a waiter.",
  },
  {
    icon: UtensilsCrossed,
    title: "Menus that stay in control",
    body: "Categories, variants, add-ons, veg/non-veg labels and sold-out toggles — publish when ready.",
  },
  {
    icon: ChefHat,
    title: "Kitchen display built for rush hour",
    body: "Large readable tickets, timers, accept/prepare/ready flow, and reconnect-safe updates.",
  },
  {
    icon: BellRing,
    title: "Waiter panel & requests",
    body: "Call-waiter, water and bill requests route to the right table with acknowledgements.",
  },
  {
    icon: CreditCard,
    title: "Pay online or at counter",
    body: "UPI and cards through your own payment provider, or settle at the counter. Your money, your account.",
  },
  {
    icon: LayoutDashboard,
    title: "Owner dashboard & reports",
    body: "Today's sales, pending payments, top items and feedback — in INR, on your timezone.",
  },
];

const steps = [
  { n: "1", title: "Scan", body: "Guest scans the table QR. The menu opens in their browser — that's it." },
  { n: "2", title: "Order & pay", body: "They customize items, order, and pay online or at the counter. The bill consolidates every round." },
  { n: "3", title: "Serve", body: "Kitchen and floor staff see live tickets. Guests track status and get a digital receipt." },
];

export default function LandingPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-background">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 [background:radial-gradient(60rem_30rem_at_80%_-10%,var(--color-brand-tint),transparent)]"
        />
        <div className="relative mx-auto grid max-w-6xl gap-12 px-4 md:px-12 py-16 md:grid-cols-2 md:items-center md:py-24">
          <div>
            <Badge variant="brand" className="mb-4">
              Piloting in Bhilai · Durg · Raipur
            </Badge>
            <h1 className="font-display text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
              Scan. Order.
              <br />
              <span className="text-primary dark:text-brand-lavender">Serve.</span>
            </h1>
            <p className="mt-5 max-w-md text-lg text-muted-foreground">
              Servora turns a table QR into a complete ordering flow — menu,
              payment, kitchen and bill — so your team serves guests, not
              queues.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button size="lg" asChild>
                <Link href="/demo">
                  Try the demo <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/contact">Talk to us</Link>
              </Button>
            </div>
            <p className="mt-4 text-xs text-muted-foreground">
              Mobile web — no app download or guest accounts required.
            </p>
          </div>

          {/* CSS phone mockup — interface preview, not a mockup image */}
          <div className="mx-auto w-full max-w-[320px]" aria-hidden>
            <div className="rounded-[2.2rem] border-4 border-foreground/90 bg-card p-3 shadow-2xl">
              <div className="rounded-[1.7rem] border bg-background p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[10px] uppercase tracking-wide text-muted-foreground">
                      Table 5
                    </p>
                    <p className="font-display text-sm font-bold">
                      Brew &amp; Bloom Café
                    </p>
                  </div>
                  <LogoMark variant="light" className="h-5 dark:hidden" />
                  <LogoMark variant="dark" className="hidden h-5 dark:block" />
                </div>
                <div className="mt-3 flex gap-1.5 overflow-hidden text-[10px]">
                  {["All", "Espresso", "Chai", "Mains", "Desserts"].map((c, i) => (
                    <span
                      key={c}
                      className={
                        i === 0
                          ? "rounded-full bg-primary px-2.5 py-1 font-medium text-primary-foreground"
                          : "rounded-full bg-muted px-2.5 py-1 text-muted-foreground"
                      }
                    >
                      {c}
                    </span>
                  ))}
                </div>
                <div className="mt-3 space-y-2">
                  {[
                    { n: "Cappuccino", p: "₹160", veg: true },
                    { n: "Paneer Tikka Sandwich", p: "₹240", veg: true },
                    { n: "Chicken Keema Pav", p: "₹340", veg: false },
                  ].map((i) => (
                    <div
                      key={i.n}
                      className="flex items-center justify-between rounded-lg border p-2.5"
                    >
                      <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-md bg-accent" />
                        <div>
                          <p className="text-xs font-medium">{i.n}</p>
                          <p className="text-[10px] text-muted-foreground">
                            {i.p}
                          </p>
                        </div>
                      </div>
                      <span className="rounded-md bg-secondary px-2 py-1 text-[10px] font-semibold text-secondary-foreground">
                        Add
                      </span>
                    </div>
                  ))}
                </div>
                <div className="mt-3 rounded-lg bg-primary px-3 py-2.5 text-center text-xs font-semibold text-primary-foreground dark:bg-primary dark:text-primary-foreground">
                  View cart · ₹400
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="border-y bg-muted/40 py-14">
        <div className="mx-auto max-w-6xl px-4 md:px-12">
          <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
            From QR to served in three steps
          </h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {steps.map((s) => (
              <Card key={s.n}>
                <CardContent className="p-5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ink font-display text-sm font-extrabold text-ink-foreground">
                    {s.n}
                  </span>
                  <h3 className="mt-3 font-display text-lg font-bold">
                    {s.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-muted-foreground">{s.body}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-14">
        <div className="mx-auto max-w-6xl px-4 md:px-12">
          <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
            One system for the whole floor
          </h2>
          <p className="mt-2 max-w-xl text-muted-foreground">
            Guests, kitchen, waiters, managers and platform admins each get an
            interface built for their job — on the same source of truth.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <Card key={f.title}>
                <CardContent className="p-5">
                  <f.icon className="h-6 w-6 text-primary dark:text-brand-lavender" />
                  <h3 className="mt-3 font-display text-base font-bold">
                    {f.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-muted-foreground">
                    {f.body}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Band */}
      <section className="bg-foreground py-14 text-background dark:bg-card dark:text-card-foreground">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 md:px-12 md:flex-row md:items-center">
          <div>
            <div className="flex items-center gap-2">
              <ScanLine className="h-5 w-5 text-brand-lavender" />
              <p className="text-sm font-semibold uppercase tracking-widest text-brand-lavender">
                For independent cafés &amp; restaurants
              </p>
            </div>
            <h2 className="mt-3 font-display text-2xl font-bold tracking-tight sm:text-3xl">
              Subscription software, not a cut of your food sales.
            </h2>
            <p className="mt-2 max-w-lg text-sm text-background/70 dark:text-muted-foreground">
              Merchant SaaS pricing — your orders stay your revenue. Pilot cohort
              of up to ten merchants onboarding now.
            </p>
          </div>
          <div className="flex gap-3">
            <Button size="lg" variant="secondary" asChild>
              <Link href="/pricing">See pilot pricing</Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              asChild
              className="border-background/30 bg-transparent text-background hover:bg-background/10 hover:text-background dark:border-border dark:text-foreground"
            >
              <Link href="/contact">
                <Store className="h-4 w-4" /> Join the pilot
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Interfaces */}
      <section className="py-14">
        <div className="mx-auto max-w-6xl px-4 md:px-12">
          <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
            Explore every interface in the demo
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { href: "/q/svqr_k7Xm2pQ9vL4nR8tB", t: "Guest ordering", d: "Scan the demo QR → menu → cart → order.", icon: QrCode },
              { href: "/kitchen", t: "Kitchen display", d: "Live tickets, timers, status flow.", icon: ChefHat },
              { href: "/staff/tables", t: "Waiter panel", d: "Tables, requests, bills.", icon: BellRing },
              { href: "/merchant/overview", t: "Owner dashboard", d: "Sales, menu, staff, reports.", icon: Receipt },
            ].map((x) => (
              <Link key={x.href} href={x.href}>
                <Card className="h-full transition-shadow hover:shadow-md">
                  <CardContent className="p-5">
                    <x.icon className="h-5 w-5 text-primary dark:text-brand-lavender" />
                    <p className="mt-2 font-display text-sm font-bold">{x.t}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{x.d}</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
