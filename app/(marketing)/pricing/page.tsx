import type { Metadata } from "next";
import Link from "next/link";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { plans } from "@/modules/subscriptions/fixtures";

export const metadata: Metadata = { title: "Pricing" };

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 md:px-12 py-14">
      <Badge variant="secondary">Merchant SaaS — no commission on orders</Badge>
      <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
        Pilot pricing, set with our first merchants
      </h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">
        Servora charges a subscription, not a percentage of food sales. We are
        finalizing plan pricing with the pilot cohort — join and help shape it.
        Third-party charges (payment gateway fees, your own devices) are
        separate.
      </p>

      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {plans.map((p) => (
          <Card key={p.slug} className={p.slug === "starter" ? "border-primary" : ""}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>{p.name}</CardTitle>
                {p.slug === "pilot" && <Badge variant="secondary">Now onboarding</Badge>}
              </div>
              <p className="font-display text-2xl font-extrabold">
                Pilot terms
              </p>
              <p className="text-xs text-muted-foreground">
                Public pricing announced after owner approval
              </p>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2.5 text-sm">
                <li className="flex gap-2">
                  <Check className="mt-0.5 h-4 w-4 text-success" />
                  Up to {p.includedPoints} service points · {p.includedOutlets}{" "}
                  outlet{p.includedOutlets > 1 ? "s" : ""}
                </li>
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
        <h2 className="font-display text-lg font-bold">What the pilot includes</h2>
        <ul className="mt-3 grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
          <li>· Manual onboarding and billing during the pilot</li>
          <li>· Printable QR sheets — use your existing printer or paper</li>
          <li>· Works on your staff&apos;s own phones/tablets</li>
          <li>· Pay-at-counter while online payments are approved</li>
          <li>· English + Hindi guest experience</li>
          <li>· No POS replacement required</li>
        </ul>
        <Button className="mt-6" asChild>
          <Link href="/contact">Apply for the pilot</Link>
        </Button>
      </div>
    </div>
  );
}
