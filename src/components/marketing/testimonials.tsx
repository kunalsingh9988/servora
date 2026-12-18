import { Star } from "lucide-react";
import { Marquee } from "@/components/marketing/marquee";

const quotes = [
  {
    q: "Servora changed how our floor runs. Orders hit the kitchen before the guest even puts their phone down.",
    n: "Rahul Verma",
    r: "Café Owner · Raipur",
  },
  {
    q: "Friday rushes used to mean lost KOTs and angry guests. Now every ticket is timed and tracked.",
    n: "Priya Sharma",
    r: "Restaurateur · Bhilai",
  },
  {
    q: "We run three outlets on one dashboard. Menu changes go live everywhere in seconds.",
    n: "Arjun Mehta",
    r: "Franchise Operator · Durg",
  },
  {
    q: "The KDS alone paid for the subscription — prep times dropped and bill disputes disappeared.",
    n: "Sneha Iyer",
    r: "Cloud Kitchen Founder · Nagpur",
  },
  {
    q: "Guests love scanning and paying by UPI. Our staff finally serve instead of chasing bills.",
    n: "Vikram Rao",
    r: "GM, Bar & Grill · Raipur",
  },
];

/** Infinite testimonial carousel (marquee, pauses on hover). */
export function Testimonials() {
  return (
    <Marquee
      duration={42}
      className="mt-10 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]"
    >
      {quotes.map((t) => (
        <figure
          key={t.n}
          className="mx-2 flex w-80 shrink-0 flex-col rounded-2xl border bg-card p-6 shadow-sm sm:w-96"
        >
          <div className="flex gap-0.5 text-primary">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className="h-3.5 w-3.5 fill-current" />
            ))}
          </div>
          <blockquote className="mt-3 flex-1 text-sm leading-relaxed text-foreground/90">
            “{t.q}”
          </blockquote>
          <figcaption className="mt-4 flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-tint font-display text-xs font-bold text-brand-tint-foreground">
              {t.n.split(" ").map((w) => w[0]).join("")}
            </span>
            <span>
              <span className="block text-sm font-semibold">{t.n}</span>
              <span className="block text-xs text-muted-foreground">{t.r}</span>
            </span>
          </figcaption>
        </figure>
      ))}
    </Marquee>
  );
}
