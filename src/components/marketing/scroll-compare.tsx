"use client";

import { useEffect, useRef, useState } from "react";
import { Check, X } from "lucide-react";
import { LogoMark } from "@/components/brand/logo";
import { cn } from "@/lib/utils";

const beforeItems = [
  "Orders scribbled on paper KOTs",
  "Guests waving to catch a waiter",
  "Bills tallied manually at the counter",
  "No idea which items actually sell",
];

const afterItems = [
  "Orders sync to the kitchen in real time",
  "Guests order and pay from the table",
  "Every bill consolidates itself",
  "Live reports — items, hours, staff",
];

/**
 * Scroll-driven before/after comparison — the panel is pinned while a
 * dark "after" card wipes across the light "before" card, matching the
 * Framer reference's sticky reveal.
 */
export function ScrollCompare() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [p, setP] = useState(0);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const total = r.height - window.innerHeight;
        const done = Math.min(Math.max(-r.top, 0), total);
        setP(total > 0 ? done / total : 0);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // Wipe covers the card between 8% and 80% of the scroll timeline.
  const reveal = Math.min(Math.max((p - 0.08) / 0.72, 0), 1);
  const pct = reveal * 100;
  const afterActive = reveal > 0.5;

  return (
    <div ref={wrapRef} className="relative h-[260vh]">
      <div className="sticky top-0 flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-20 md:px-12">
        <h2 className="text-center font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
          Smarter service starts
          <br />
          with clear data
        </h2>

        {/* tab labels */}
        <div className="mt-10 flex w-full max-w-3xl items-center justify-between px-2">
          <span
            className={cn(
              "rounded-full px-4 py-2 font-display text-sm font-semibold transition-all duration-500",
              !afterActive
                ? "bg-ink text-ink-foreground"
                : "bg-transparent text-muted-foreground",
            )}
          >
            Before Servora
          </span>
          <span
            className={cn(
              "rounded-full px-4 py-2 font-display text-sm font-semibold transition-all duration-500",
              afterActive
                ? "bg-primary text-primary-foreground"
                : "bg-transparent text-muted-foreground",
            )}
          >
            After Servora
          </span>
        </div>

        {/* comparison card — grid stack sizes to the taller layer */}
        <div className="relative mt-5 w-full max-w-3xl">
          <div className="grid overflow-hidden rounded-3xl border shadow-xl">
            {/* BEFORE layer */}
            <div className="col-start-1 row-start-1 bg-secondary p-7 sm:p-10">
              <p className="font-display text-xl font-bold text-muted-foreground sm:text-2xl">
                The old way to run the floor
              </p>
              <ul className="mt-6 space-y-4">
                {beforeItems.map((t) => (
                  <li key={t} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-ink/10">
                      <X className="h-3 w-3 text-foreground/60" />
                    </span>
                    <span className="text-sm text-foreground/70 sm:text-base">
                      {t}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex gap-3">
                <span className="rounded-lg bg-background px-4 py-2 text-sm font-semibold text-foreground/50 line-through">
                  Paper KOTs
                </span>
                <span className="rounded-lg bg-background px-4 py-2 text-sm font-semibold text-foreground/50 line-through">
                  Counter queues
                </span>
              </div>
            </div>

            {/* AFTER layer — clipped wipe */}
            <div
              className="col-start-1 row-start-1 bg-ink p-7 text-ink-foreground sm:p-10"
              style={{ clipPath: `inset(0 0 0 ${100 - pct}%)` }}
            >
              <p className="font-display text-xl font-bold sm:text-2xl">
                Smarter way to run
                <br />
                your restaurant
              </p>
              <ul className="mt-6 space-y-4">
                {afterItems.map((t) => (
                  <li key={t} className="flex items-start gap-3">
                    <Check className="mt-0.5 h-5 w-5 shrink-0 text-brand-lavender" />
                    <span className="text-sm text-ink-foreground/90 sm:text-base">
                      {t}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex gap-3">
                <div className="rounded-xl border border-ink-border bg-white/5 px-4 py-2.5">
                  <p className="font-display text-lg font-bold">3X</p>
                  <p className="text-[11px] text-ink-muted">Faster order flow</p>
                </div>
                <div className="rounded-xl border border-ink-border bg-white/5 px-4 py-2.5">
                  <p className="font-display text-lg font-bold">24/7</p>
                  <p className="text-[11px] text-ink-muted">Live sync</p>
                </div>
              </div>
            </div>
          </div>

          {/* wipe handle */}
          <div
            className="pointer-events-none absolute top-0 h-full"
            style={{ left: `${100 - pct}%` }}
          >
            <div className="absolute inset-y-0 w-px -translate-x-1/2 bg-foreground/15" />
            <div className="absolute top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-brand-lavender shadow-xl ring-4 ring-background">
              <LogoMark variant="light" className="h-7" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
