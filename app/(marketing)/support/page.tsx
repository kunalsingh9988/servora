import type { Metadata } from "next";
import { Mail } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = { title: "Support" };

const faqs = [
  {
    q: "Do my guests need to install an app?",
    a: "No. Guests scan the table QR and order in their browser — no downloads, no accounts.",
  },
  {
    q: "Do I need to replace my POS or buy hardware?",
    a: "No POS replacement is required for the pilot. Staff can use their own phones or tablets, and QR sheets can be printed on any ordinary printer or paper.",
  },
  {
    q: "How do payments reach me?",
    a: "Online payments go through your own payment provider account (UPI/cards) — Servora never holds or pools your food revenue. Pay-at-counter works from day one.",
  },
  {
    q: "What happens if the internet drops during service?",
    a: "The kitchen board reconnects and resyncs automatically when the network returns. Staff can always fall back to manual order entry.",
  },
  {
    q: "Can one QR code be shared and misused remotely?",
    a: "A QR alone can't order — staff must open a table session first. Sessions can also require a PIN told to seated guests only.",
  },
  {
    q: "Is the menu available in Hindi?",
    a: "Yes. The guest interface supports English and Hindi, and merchants can supply translated item names.",
  },
];

export default function SupportPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 md:px-12 py-14">
      <Badge variant="secondary">Support</Badge>
      <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight">
        How can we help?
      </h1>
      <p className="mt-3 text-muted-foreground">
        During the pilot every merchant has a direct line to the team.
      </p>

      <div className="mt-6 rounded-xl border bg-muted/40 p-5">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <Mail className="h-4 w-4" /> Email support
        </p>
        <a
          href="mailto:hello@servora.in"
          className="mt-1 block text-sm text-primary underline dark:text-brand-lavender"
        >
          hello@servora.in
        </a>
        <p className="mt-1 text-xs text-muted-foreground">
          Pilot hours: 09:00–21:00 IST, daily
        </p>
      </div>

      <h2 className="mt-10 font-display text-xl font-bold">
        Frequently asked questions
      </h2>
      <Accordion type="single" collapsible className="mt-4">
        {faqs.map((f, i) => (
          <AccordionItem key={i} value={`faq-${i}`}>
            <AccordionTrigger>{f.q}</AccordionTrigger>
            <AccordionContent className="text-muted-foreground">
              {f.a}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
