import type { Metadata } from "next";
import { Mail, MapPin } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ContactForm } from "@/components/marketing/contact-form";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <div className="mx-auto grid max-w-5xl gap-10 px-4 md:px-12 py-14 md:grid-cols-2">
      <div>
        <h1 className="font-display text-3xl font-extrabold tracking-tight">
          Talk to us about the pilot
        </h1>
        <p className="mt-3 text-muted-foreground">
          We&apos;re onboarding up to ten independent cafés and restaurants in
          Bhilai, Durg and Raipur. Tell us about your venue and we&apos;ll set
          up a walkthrough on your own devices.
        </p>
        <div className="mt-8 space-y-4 text-sm">
          <p className="flex items-center gap-3">
            <Mail className="h-4 w-4 text-primary dark:text-brand-lavender" />
            <a href="mailto:hello@servora.in" className="hover:underline">
              hello@servora.in
            </a>
          </p>
          <p className="flex items-center gap-3">
            <MapPin className="h-4 w-4 text-primary dark:text-brand-lavender" />
            Bhilai, Chhattisgarh, India
          </p>
        </div>
        <div className="mt-8 rounded-xl border bg-muted/40 p-5 text-sm text-muted-foreground">
          Prefer email? Write to{" "}
          <a href="mailto:hello@servora.in" className="font-medium text-foreground hover:underline">
            hello@servora.in
          </a>{" "}
          with your venue name, city and rough table count.
        </div>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Request a demo</CardTitle>
        </CardHeader>
        <CardContent>
          <ContactForm />
        </CardContent>
      </Card>
    </div>
  );
}
