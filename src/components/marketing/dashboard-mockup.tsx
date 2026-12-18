import {
  BellRing,
  ChefHat,
  IndianRupee,
  LayoutDashboard,
  QrCode,
  Search,
  ShieldCheck,
  Star,
  Wallet,
  Zap,
} from "lucide-react";
import { LogoMark } from "@/components/brand/logo";
import { cn } from "@/lib/utils";

const kpis = [
  { label: "Today's sales", value: "₹24,860", delta: "+18.2%" },
  { label: "Live orders", value: "12", delta: "+4 new" },
  { label: "Avg. prep time", value: "14 min", delta: "-2 min" },
];

const bars = [34, 52, 44, 66, 58, 82, 74, 95, 68, 88, 100, 79];

const tickets = [
  { id: "#1042", table: "T-05", items: "2x Paneer Tikka, 1x Cold Brew", state: "Cooking", cls: "bg-brand-tint text-brand-tint-foreground" },
  { id: "#1041", table: "T-12", items: "1x Keema Pav, 2x Chai", state: "Accepted", cls: "bg-secondary text-secondary-foreground" },
  { id: "#1040", table: "T-03", items: "3x Cappuccino", state: "Ready", cls: "bg-ink text-ink-foreground" },
];

/** CSS dashboard preview — markup, not a screenshot. */
export function DashboardMockup({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "overflow-hidden rounded-2xl border bg-card text-left shadow-[0_24px_80px_-24px_rgb(27_8_155/0.35)] ring-1 ring-black/5",
        className,
      )}
    >
      {/* browser chrome */}
      <div className="flex items-center gap-2 border-b bg-secondary/60 px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        <span className="mx-auto flex h-6 w-48 items-center justify-center gap-1.5 rounded-md bg-background text-[10px] text-muted-foreground">
          <ShieldCheck className="h-3 w-3 text-success" />
          app.servora.in/merchant/overview
        </span>
      </div>

      <div className="flex">
        {/* mini sidebar */}
        <div className="hidden w-40 shrink-0 flex-col gap-1 border-r bg-ink p-3 sm:flex">
          <div className="mb-2 flex items-center gap-2 px-1">
            <LogoMark variant="dark" className="h-5" />
            <span className="font-display text-xs font-bold text-ink-foreground">
              Servora
            </span>
          </div>
          {[
            { icon: LayoutDashboard, label: "Overview", active: true },
            { icon: QrCode, label: "Orders", active: false },
            { icon: ChefHat, label: "Menu", active: false },
            { icon: Wallet, label: "Payments", active: false },
            { icon: BellRing, label: "Requests", active: false },
          ].map((i) => (
            <div
              key={i.label}
              className={cn(
                "flex items-center gap-2 rounded-md px-2 py-1.5 text-[10px] font-medium",
                i.active
                  ? "bg-primary text-primary-foreground"
                  : "text-ink-muted",
              )}
            >
              <i.icon className="h-3 w-3" />
              {i.label}
            </div>
          ))}
        </div>

        {/* main pane */}
        <div className="min-w-0 flex-1 bg-background p-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="font-display text-sm font-bold">
                Today at Brew &amp; Bloom Café
              </p>
              <p className="text-[10px] text-muted-foreground">
                Service running · 18 tables live
              </p>
            </div>
            <span className="flex h-6 w-32 items-center gap-1.5 rounded-md border bg-secondary/60 px-2 text-[10px] text-muted-foreground">
              <Search className="h-3 w-3" /> Search orders…
            </span>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2">
            {kpis.map((k) => (
              <div key={k.label} className="rounded-lg border p-2.5">
                <p className="text-[9px] text-muted-foreground">{k.label}</p>
                <p className="font-display text-sm font-bold">{k.value}</p>
                <p className="text-[9px] font-semibold text-success">{k.delta}</p>
              </div>
            ))}
          </div>

          <div className="mt-3 grid grid-cols-5 gap-2">
            {/* chart */}
            <div className="col-span-3 rounded-lg border p-3">
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-semibold">Sales by hour</p>
                <p className="text-[9px] text-muted-foreground">₹ INR</p>
              </div>
              <div className="mt-2 flex h-16 items-end gap-1">
                {bars.map((b, i) => (
                  <span
                    key={i}
                    className={cn(
                      "flex-1 rounded-t-sm",
                      i === 10 ? "bg-primary" : "bg-brand-tint",
                    )}
                    style={{ height: `${b}%` }}
                  />
                ))}
              </div>
            </div>
            {/* live tickets */}
            <div className="col-span-2 space-y-1.5 rounded-lg border p-3">
              <p className="text-[10px] font-semibold">Live KDS</p>
              {tickets.map((t) => (
                <div key={t.id} className="rounded-md border p-1.5">
                  <div className="flex items-center justify-between">
                    <p className="text-[9px] font-bold">
                      {t.id} · {t.table}
                    </p>
                    <span
                      className={cn(
                        "rounded-full px-1.5 py-0.5 text-[8px] font-semibold",
                        t.cls,
                      )}
                    >
                      {t.state}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-[8px] text-muted-foreground">
                    {t.items}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const chips = [
  { icon: Star, title: "4.9/5", sub: "Merchant rating", pos: "left-[-1rem] top-10 sm:left-[-2.5rem]", anim: "animate-float-y" },
  { icon: ShieldCheck, title: "UPI + cards", sub: "PCI-DSS partner rails", pos: "right-[-0.5rem] top-24 sm:right-[-2rem]", anim: "animate-float-y-slow" },
  { icon: Zap, title: "Real-time KDS", sub: "Tickets sync in <1s", pos: "bottom-10 left-[-0.5rem] sm:left-[-2rem]", anim: "animate-float-y-slower" },
] as const;

/** Dashboard mockup wrapped with floating stat chips, like the reference hero. */
export function HeroVisual({ className }: { className?: string }) {
  return (
    <div className={cn("relative", className)}>
      <DashboardMockup />
      {chips.map((c) => (
        <div
          key={c.title}
          className={cn(
            "absolute flex items-center gap-2.5 rounded-xl border bg-card/95 px-3.5 py-2.5 shadow-lg backdrop-blur",
            c.pos,
            c.anim,
          )}
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <c.icon className="h-4 w-4" />
          </span>
          <span>
            <span className="block font-display text-xs font-bold leading-tight">
              {c.title}
            </span>
            <span className="block text-[10px] leading-tight text-muted-foreground">
              {c.sub}
            </span>
          </span>
        </div>
      ))}
      {/* rating chip bottom-right */}
      <div className="absolute -bottom-5 right-8 flex animate-float-y items-center gap-2 rounded-xl border bg-card/95 px-3.5 py-2.5 shadow-lg backdrop-blur">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-ink text-brand-lavender">
          <IndianRupee className="h-4 w-4" />
        </span>
        <span>
          <span className="block font-display text-xs font-bold leading-tight">
            ₹24,860 today
          </span>
          <span className="block text-[10px] leading-tight text-muted-foreground">
            Settled via UPI
          </span>
        </span>
      </div>
    </div>
  );
}
