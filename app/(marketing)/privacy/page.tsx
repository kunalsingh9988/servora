import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = { title: "Privacy policy" };

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 md:px-12 py-14">
      <Badge variant="secondary">Draft — pending owner review</Badge>
      <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight">
        Privacy policy
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Last reviewed: December 2026 · This draft describes intended practice;
        the final policy is published with owner approval before launch.
      </p>

      <div className="prose-sm mt-8 space-y-6 text-sm leading-relaxed">
        <section>
          <h2 className="font-display text-lg font-bold">What we collect</h2>
          <p className="mt-2 text-muted-foreground">
            Guests order without accounts. We store order contents, table
            session identifiers and optional contact details only when a
            merchant&apos;s policy requires them. Workforce users (owners, staff)
            have accounts with name, email and role. We never store card
            numbers, CVV, UPI PINs or bank credentials — payments are handled
            by the merchant&apos;s own payment provider.
          </p>
        </section>
        <section>
          <h2 className="font-display text-lg font-bold">How it&apos;s used</h2>
          <p className="mt-2 text-muted-foreground">
            Order data exists to serve you: preparing food, settling bills,
            printing receipts and producing the merchant&apos;s own sales reports.
            Platform staff do not get routine access to guest details.
          </p>
        </section>
        <section>
          <h2 className="font-display text-lg font-bold">Retention &amp; deletion</h2>
          <p className="mt-2 text-muted-foreground">
            Order and financial records are retained per the merchant&apos;s legal
            obligations; guest session tokens are short-lived and revoked when
            a session closes. Deactivation of a business never deletes paid
            receipts or historical orders.
          </p>
        </section>
        <section>
          <h2 className="font-display text-lg font-bold">Contact</h2>
          <p className="mt-2 text-muted-foreground">
            Questions or export/deletion requests:{" "}
            <a href="mailto:hello@servora.in" className="text-primary underline dark:text-brand-lavender">
              hello@servora.in
            </a>
            . Applicable Indian regulations are reviewed with qualified
            professionals before launch.
          </p>
        </section>
      </div>
    </div>
  );
}
