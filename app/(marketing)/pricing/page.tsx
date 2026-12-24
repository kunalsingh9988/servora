import type { Metadata } from "next";
import Link from "next/link";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PLANS, formatPlanPrice } from "@/lib/plans";

export const metadata: Metadata = { title: "Pricing" };

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 md:px-12 py-14">
      <Badge variant="secondary">Flat subscription — zero commission on orders</Badge>
      <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
        Simple monthly pricing, free during the pilot
      </h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">
        Servora charges a flat subscription, never a percentage of your food
        sales — a commission-based platform taking 3% costs you more than our
        top plan once you pass ₹1.3 lakh in monthly QR orders. Pilot merchants
        use every feature free; billing starts only when online payments
        launch, with advance notice. GST and payment-gateway charges extra
        where applicable.
      </p>

      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {PLANS.map((p) => (
          <Card key={p.slug} className={p.popular ? "border-primary shadow-lg shadow-primary/10" : ""}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>{p.name}</CardTitle>
                {p.popular && <Badge>Most popular</Badge>}
              </div>
              <p className="font-display text-2xl font-extrabold">
                {formatPlanPrice(p.monthlyPaise)}
                <span className="ml-1 text-sm font-medium text-muted-foreground">/month</span>
              </p>
              <p className="text-xs font-medium text-success">
                Free during pilot — no charge before launch
              </p>
              <p className="text-xs text-muted-foreground">{p.tagline}</p>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2.5 text-sm">
                <li className="flex gap-2">
                  <Check className="mt-0.5 h-4 w-4 text-success" />
                  Up to {p.includedPoints} service points · {p.includedOutlets}{" "}
                  outlet{p.includedOutlets > 1 ? "s" : ""}
                </li>
                {p.includes && (
                  <li className="text-xs font-medium text-muted-foreground">{p.includes}</li>
                )}
                {p.features.map((f) => (
                  <li key={f} className="flex gap-2">
                    <Check className="mt-0.5 h-4 w-4 text-success" />
                    {f}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-10 rounded-xl border bg-muted/40 p-6">
        <h2 className="font-display text-lg font-bold">Every plan includes</h2>
        <ul className="mt-3 grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
          <li>· Unlimited orders — zero commission, always</li>
          <li>· Printable QR sheets — use your existing printer and paper</li>
          <li>· Works on your staff&apos;s own phones/tablets — no hardware to buy</li>
          <li>· English + Hindi guest experience</li>
          <li>· Realtime order flow — kitchen and waiters see orders instantly</li>
          <li>· No POS replacement required</li>
        </ul>
        <Button className="mt-6" asChild>
          <Link href="/demo">Start free — join the pilot</Link>
        </Button>
      </div>
    </div>
  );
}
