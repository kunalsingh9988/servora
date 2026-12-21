import { BellRing, Check, Flame } from "lucide-react";
import { Marquee } from "@/components/marketing/marquee";

const kdsChips = [
  "Course routing",
  "Prep timers",
  "Bump bar",
  "Priority flags",
  "Reconnect-safe",
  "Station filters",
  "Late-ticket alerts",
];

function Chip({ children }: { children: string }) {
  return (
    <span className="mx-1.5 whitespace-nowrap rounded-full bg-background px-3.5 py-1.5 text-xs font-medium text-foreground/80 shadow-sm ring-1 ring-border">
      {children}
    </span>
  );
}

/* Card 1 — Live kitchen display: mini ticket board + chip ticker */
function KdsCard() {
  const cols = [
    {
      h: "Placed",
      tickets: [
        { id: "#1043", t: "2x Masala Dosa", m: "04:32" },
        { id: "#1044", t: "1x Filter Coffee", m: "02:10" },
      ],
    },
    {
      h: "Cooking",
      tickets: [
        { id: "#1042", t: "3x Paneer Tikka", hot: true, m: "08:44" },
        { id: "#1041", t: "2x Keema Pav", m: "06:15" },
      ],
    },
    { h: "Ready", tickets: [{ id: "#1040", t: "1x Club Sandwich", m: "12:03" }] },
  ];
  return (
    <div className="flex h-full flex-col rounded-3xl bg-secondary p-6 sm:p-8">
      <h3 className="text-center font-display text-xl font-bold">
        Live kitchen display
      </h3>
      <div className="mt-6 flex flex-1 items-start justify-center gap-2.5">
        {cols.map((c) => (
          <div key={c.h} className="w-28 space-y-2">
            <p className="text-center text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              {c.h}
            </p>
            {c.tickets.map((t) => (
              <div
                key={t.id}
                className="rounded-lg border bg-card p-2 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <p className="text-[10px] font-bold">{t.id}</p>
                  {t.hot && <Flame className="h-3 w-3 text-warning" />}
                </div>
                <p className="mt-0.5 text-[9px] text-muted-foreground">{t.t}</p>
                <p className="mt-1 font-mono text-[9px] text-primary">
                  {t.m}
                </p>
              </div>
            ))}
          </div>
        ))}
      </div>
      <Marquee duration={20} className="mt-6 [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
        {kdsChips.map((c) => (
          <Chip key={c}>{c}</Chip>
        ))}
      </Marquee>
    </div>
  );
}

/* Card 2 — Revenue insights: animated chart + live badges */
function ChartCard() {
  const path =
    "M0,88 C20,84 30,70 45,66 C60,62 70,74 85,68 C100,62 105,30 125,24 C145,18 160,44 180,52 C200,60 215,54 235,58 C255,62 270,70 300,64";
  return (
    <div className="flex h-full flex-col rounded-3xl bg-gradient-to-b from-brand-tint/70 to-secondary p-6 sm:p-8">
      <h3 className="text-center font-display text-xl font-bold">
        Revenue insights
      </h3>
      <div className="relative mt-6 flex-1 overflow-hidden rounded-2xl border bg-card p-4 shadow-sm">
        <div className="flex items-center justify-end gap-2">
          <span className="flex items-center gap-1.5 rounded-full bg-success px-2.5 py-1 text-[10px] font-semibold text-success-foreground">
            <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-current" />
            Live
          </span>
          <span className="rounded-full bg-ink px-2.5 py-1 text-[10px] font-semibold text-ink-foreground">
            +18.2%
          </span>
        </div>
        <svg viewBox="0 0 300 110" className="mt-3 w-full" fill="none">
          <path
            d={path}
            stroke="var(--color-brand-lavender)"
            strokeWidth="8"
            strokeLinecap="round"
            opacity="0.25"
          />
          <path
            d={path}
            stroke="var(--color-primary)"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray="640"
            className="animate-dash"
          />
        </svg>
        {/* travelling marker */}
        <div
          className="absolute top-[46%] h-4 w-4 animate-pin rounded-full border-[3px] border-primary bg-card shadow"
          style={{
            offsetPath: `path("${path}")`,
            offsetRotate: "0deg",
          }}
        />
        <div className="mt-2 flex justify-between text-[9px] text-muted-foreground">
          <span>12 PM</span>
          <span>4 PM</span>
          <span>8 PM</span>
          <span>11 PM</span>
        </div>
      </div>
    </div>
  );
}

/* Card 3 — Menu control: tilted stat cards on lavender gradient */
function MenuCard() {
  return (
    <div className="relative flex h-full flex-col overflow-hidden rounded-3xl bg-gradient-to-br from-brand-lavender/50 via-brand-tint to-secondary p-6">
      <h3 className="text-center font-display text-xl font-bold">
        Menu control
      </h3>
      <p className="mx-auto mt-2 max-w-xs text-center text-xs text-muted-foreground">
        Items, variants, sold-out and prices — published instantly to every
        table.
      </p>
      <div className="relative mt-4 flex flex-1 items-end justify-center">
        <div className="mb-[-8px] -rotate-6 rounded-xl border bg-card p-3 shadow-lg">
          <div className="relative h-16 w-16">
            <svg viewBox="0 0 36 36" className="h-16 w-16 -rotate-90">
              <circle cx="18" cy="18" r="15.5" fill="none" stroke="var(--color-secondary)" strokeWidth="5" />
              <circle cx="18" cy="18" r="15.5" fill="none" stroke="var(--color-primary)" strokeWidth="5" strokeDasharray="90 100" strokeLinecap="round" />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-xs font-bold">
              92%
            </span>
          </div>
          <p className="mt-1 text-center text-[9px] text-muted-foreground">
            items live
          </p>
        </div>
        <div className="mb-2 ml-[-14px] rotate-6 rounded-xl border bg-card p-3 shadow-lg">
          {[
            { n: "Cappuccino", p: "₹160" },
            { n: "Masala Dosa", p: "₹140" },
            { n: "Keema Pav", p: "₹340" },
          ].map((i) => (
            <div key={i.n} className="flex items-center justify-between gap-4 py-1">
              <span className="text-[9px] font-medium">{i.n}</span>
              <span className="text-[9px] font-bold text-primary">{i.p}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* Card 4 — Order routing: black card, giant rolling modes */
function RoutingCard() {
  const words = ["Dine-in", "Takeaway", "Delivery", "Dine-in"];
  return (
    <div className="relative flex h-full flex-col overflow-hidden rounded-3xl bg-ink p-6">
      <h3 className="text-center font-display text-xl font-bold text-ink-foreground">
        Smart order routing
      </h3>
      <div className="relative flex flex-1 items-center justify-center overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_35%,black_65%,transparent)]">
        <div className="animate-word-roll">
          {words.map((w, i) => (
            <p
              key={i}
              className="py-2 text-center font-display text-5xl font-extrabold tracking-tight text-ink-foreground/15 first:text-brand-lavender/40 sm:text-6xl [&:nth-child(2)]:text-ink-foreground/15 [&:nth-child(3)]:text-ink-foreground/15"
            >
              {w}
            </p>
          ))}
        </div>
      </div>
      <p className="text-center text-xs text-ink-muted">
        Every order lands at the right station — dine-in, takeaway or delivery —
        without a single shout across the kitchen.
      </p>
    </div>
  );
}

/* Card 5 — Instant requests: cycling notification stack + bell */
function AlertsCard() {
  const notes = [
    { icon: "🛎️", t: "Waiter called", s: "Table 07 needs assistance" },
    { icon: "💧", t: "Water request", s: "Table 12 · acknowledged" },
    { icon: "🧾", t: "Bill requested", s: "Table 04 · ₹1,240 due" },
    { icon: "🛎️", t: "Waiter called", s: "Table 07 needs assistance" },
  ];
  return (
    <div className="flex h-full flex-col rounded-3xl bg-secondary p-6">
      <h3 className="text-center font-display text-xl font-bold">
        Instant requests
      </h3>
      <div className="relative mt-6 flex flex-1 items-center gap-4">
        <div className="relative h-36 flex-1 overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_18%,black_82%,transparent)]">
          <div className="animate-notif absolute inset-x-0">
            {notes.map((n, i) => (
              <div
                key={i}
                className="mb-2.5 flex items-center gap-2.5 rounded-xl border bg-card p-2.5 shadow-sm"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-tint text-sm">
                  {n.icon}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[11px] font-semibold">{n.t}</p>
                  <p className="truncate text-[9px] text-muted-foreground">
                    {n.s}
                  </p>
                </div>
                <Check className="ml-auto h-3.5 w-3.5 text-success" />
              </div>
            ))}
          </div>
        </div>
        <span className="flex h-16 w-16 shrink-0 animate-float-y items-center justify-center rounded-2xl bg-brand-lavender/25 text-primary">
          <BellRing className="h-8 w-8" />
        </span>
      </div>
    </div>
  );
}

export function FeatureShowcase() {
  return (
    <div className="grid gap-4 md:grid-cols-6">
      <div className="min-h-[26rem] min-w-0 md:col-span-3">
        <KdsCard />
      </div>
      <div className="min-h-[26rem] min-w-0 md:col-span-3">
        <ChartCard />
      </div>
      <div className="min-h-[24rem] min-w-0 md:col-span-2">
        <MenuCard />
      </div>
      <div className="min-h-[24rem] min-w-0 md:col-span-2">
        <RoutingCard />
      </div>
      <div className="min-h-[24rem] min-w-0 md:col-span-2">
        <AlertsCard />
      </div>
    </div>
  );
}
