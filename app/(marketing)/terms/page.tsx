import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = { title: "Terms of service" };

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 md:px-12 py-14">
      <Badge variant="secondary">Draft — pending owner review</Badge>
      <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight">
        Terms of service
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Last reviewed: December 2026 · Draft for the pilot program.
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed">
        <section>
          <h2 className="font-display text-lg font-bold">The service</h2>
          <p className="mt-2 text-muted-foreground">
            Servora provides QR-based ordering, kitchen display, billing and
            reporting software to hospitality businesses on a subscription
            basis. We do not take a percentage of food orders and we are not a
            marketplace or delivery service.
          </p>
        </section>
        <section>
          <h2 className="font-display text-lg font-bold">Payments</h2>
          <p className="mt-2 text-muted-foreground">
            Guest payments settle directly to the merchant&apos;s own payment
            provider account. Servora never holds merchant food revenue.
            Payment provider fees are between the merchant and their provider.
          </p>
        </section>
        <section>
          <h2 className="font-display text-lg font-bold">Merchant responsibilities</h2>
          <p className="mt-2 text-muted-foreground">
            Merchants are responsible for menu accuracy (including allergen
            and dietary information they provide), their tax configuration,
            refund policies and lawful operation of their venue.
          </p>
        </section>
        <section>
          <h2 className="font-display text-lg font-bold">Pilot terms</h2>
          <p className="mt-2 text-muted-foreground">
            Pilot subscriptions are granted manually with defined expiry.
            Features marked as roadmap may change before general availability.
            Final terms are agreed in writing with each merchant.
          </p>
        </section>
      </div>
    </div>
  );
}
