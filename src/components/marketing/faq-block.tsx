"use client";

import Link from "next/link";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    q: "Do my guests need to install an app?",
    a: "No. Guests scan the table QR and the menu opens instantly in their browser — no app, no account, no sign-up. Works on any phone.",
  },
  {
    q: "Can I run multiple outlets on Servora?",
    a: "Yes. Growth supports up to 3 outlets and Enterprise is unlimited. Menus, staff, reports and QR codes are managed per-outlet from one dashboard.",
  },
  {
    q: "How do payments work?",
    a: "You connect your own payment provider (UPI/cards) — money settles directly into your account. Guests can also choose to pay at the counter. Servora never holds your revenue.",
  },
  {
    q: "Is there a trial before subscribing?",
    a: "Yes — every plan starts with a 14-day free trial, no credit card required. The interactive demo on this site shows the full product first.",
  },
  {
    q: "How secure is my restaurant's data?",
    a: "All traffic is encrypted, payments run on PCI-DSS compliant partner rails, staff get role-based access, and every admin action is audit-logged.",
  },
];

export function FaqBlock() {
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
      <Accordion type="single" collapsible defaultValue="item-0" className="w-full">
        {faqs.map((f, i) => (
          <AccordionItem key={f.q} value={`item-${i}`}>
            <AccordionTrigger className="py-5 text-base font-semibold hover:no-underline">
              {f.q}
            </AccordionTrigger>
            <AccordionContent className="text-[15px] leading-relaxed text-muted-foreground">
              {f.a}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>

      <div className="h-fit rounded-3xl border bg-secondary/60 p-7 lg:sticky lg:top-28">
        <div className="flex -space-x-2">
          {["KS", "AR"].map((i) => (
            <Avatar key={i} className="h-9 w-9 border-2 border-card">
              <AvatarFallback className="bg-ink text-xs font-bold text-ink-foreground">
                {i}
              </AvatarFallback>
            </Avatar>
          ))}
          <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-card bg-primary text-[10px] font-bold text-primary-foreground">
            You
          </span>
        </div>
        <h3 className="mt-5 font-display text-xl font-bold">
          Still have questions?
        </h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Reach out, and our team will guide you through setup for your venue.
        </p>
        <Link
          href="/contact"
          className="mt-5 inline-flex h-11 w-full items-center justify-center rounded-xl bg-ink text-sm font-semibold text-ink-foreground transition-all hover:bg-ink/90 active:scale-[0.98]"
        >
          Talk to our team
        </Link>
      </div>
    </div>
  );
}
