import Link from "next/link";
import {
  ArrowRight,
  ChefHat,
  CreditCard,
  LayoutDashboard,
  ScanLine,
  ShieldCheck,
  Sparkles,
  Timer,
  UtensilsCrossed,
  Zap,
} from "lucide-react";
import { LogoMark } from "@/components/brand/logo";
import { Reveal } from "@/components/marketing/reveal";
import { Marquee } from "@/components/marketing/marquee";
import { CountUp } from "@/components/marketing/count-up";
import {
  DashboardMockup,
  HeroVisual,
} from "@/components/marketing/dashboard-mockup";
import { ScrollCompare } from "@/components/marketing/scroll-compare";
import { FeatureShowcase } from "@/components/marketing/feature-showcase";
import { Testimonials } from "@/components/marketing/testimonials";
import { PricingBlock } from "@/components/marketing/pricing-block";
import { FaqBlock } from "@/components/marketing/faq-block";
import { cn } from "@/lib/utils";

function SectionHead({
  eyebrow,
  title,
  sub,
}: {
  eyebrow: string;
  title: string;
  sub?: string;
}) {
  return (
    <Reveal className="mx-auto max-w-2xl text-center">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
        {eyebrow}
      </p>
      <h2 className="mt-3 font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
        {title}
      </h2>
      {sub && (
        <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
          {sub}
        </p>
      )}
    </Reveal>
  );
}

function PillCta({
  href,
  children,
  variant = "primary",
}: {
  href: string;
  children: React.ReactNode;
  variant?: "primary" | "ink" | "white";
}) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex h-12 items-center gap-2 rounded-full px-7 text-[15px] font-semibold transition-all active:scale-[0.97]",
        variant === "primary" &&
          "bg-primary text-primary-foreground shadow-lg shadow-primary/30 hover:bg-primary/90",
        variant === "ink" &&
          "bg-ink text-ink-foreground shadow-lg hover:bg-ink/90",
        variant === "white" &&
          "bg-white text-ink shadow-lg hover:bg-white/90",
      )}
    >
      {children}
    </Link>
  );
}

export default function LandingPage() {
  return (
    <>
      {/* ── Hero ─────────────────────────────────────────── */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 [background:radial-gradient(70rem_38rem_at_50%_-12%,var(--color-brand-tint),transparent_70%)]"
        />
        <div className="relative mx-auto max-w-6xl px-4 pt-16 md:px-12 md:pt-24">
          <Reveal className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border bg-card px-4 py-1.5 text-xs font-semibold text-muted-foreground shadow-sm">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              Restaurant Ordering Platform
            </span>
            <h1 className="mt-6 font-display text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
              Optimize your service with QR ordering, a live kitchen, and
              real-time insights.
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Servora turns a table QR into a complete ordering flow — menu,
              payment, kitchen and bill — so your team serves guests, not
              queues.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <PillCta href="/demo">
                Try free demo
                <ArrowRight className="h-4 w-4" />
              </PillCta>
              <PillCta href="#how-it-works" variant="ink">
                See how it works
              </PillCta>
            </div>
          </Reveal>

          <Reveal delay={200} y={40} className="mt-14 md:mt-20">
            <HeroVisual className="mx-auto max-w-4xl" />
          </Reveal>
        </div>
      </section>

      {/* ── Trusted-by marquee ───────────────────────────── */}
      <section className="mt-20 border-y py-10">
        <Reveal>
          <p className="text-center text-sm font-semibold text-muted-foreground">
            Trusted by restaurants and café teams across India
          </p>
          <Marquee
            duration={30}
            className="mt-7 [mask-image:linear-gradient(to_right,transparent,black_15%,black_85%,transparent)]"
          >
            {[
              "Brew & Bloom",
              "NIRVANA CAFÉ",
              "Dastarkhwan",
              "Madras Filter House",
              "The Pink Table",
              "KADHAI",
              "Café Kudla",
              "Tiffin Trails",
            ].map((n, i) => (
              <span
                key={n}
                className={cn(
                  "mx-8 whitespace-nowrap font-display text-xl font-bold text-foreground/35",
                  i % 3 === 1 && "font-mono text-lg tracking-widest",
                  i % 3 === 2 && "italic",
                )}
              >
                {n}
              </span>
            ))}
          </Marquee>
        </Reveal>
      </section>

      {/* ── Before / After — scroll-driven comparison ────── */}
      <section aria-label="Before and after Servora">
        <ScrollCompare />
      </section>

      {/* ── Challenges ───────────────────────────────────── */}
      <section className="py-20 md:py-28">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 md:px-12 lg:grid-cols-2 lg:items-center">
          <Reveal>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
              Challenges
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
              {["Challenges", "of", "running", "a", "restaurant", "today"].map(
                (w, i) => (
                  <Reveal
                    key={w + i}
                    delay={i * 90}
                    className="mr-3 inline-block last:mr-0"
                  >
                    {w}
                  </Reveal>
                ),
              )}
            </h2>
          </Reveal>
          <div>
            <Reveal delay={120}>
              <ul className="space-y-4">
                {[
                  "Orders and bills live on paper, in heads, or in five different apps",
                  "Guests wait to order, wait for the bill, and leave waiting",
                  "Kitchen hears orders verbally — mistakes compound at rush hour",
                  "Owners fly blind on which items, hours and staff actually perform",
                ].map((t) => (
                  <li key={t} className="flex items-start gap-3">
                    <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-primary" />
                    <span className="text-[15px] leading-relaxed text-foreground/80">
                      {t}
                    </span>
                  </li>
                ))}
              </ul>
            </Reveal>
            <div className="mt-10 grid grid-cols-2 gap-4">
              <Reveal delay={200}>
                <div className="rounded-3xl border bg-secondary/60 p-6">
                  <p className="font-display text-5xl font-extrabold tracking-tight sm:text-6xl">
                    <CountUp to={68} suffix="%" />
                  </p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    of dine-in orders still reach the kitchen on paper or by
                    word of mouth
                  </p>
                </div>
              </Reveal>
              <Reveal delay={300}>
                <div className="rounded-3xl border bg-secondary/60 p-6">
                  <p className="font-display text-5xl font-extrabold tracking-tight sm:text-6xl">
                    <CountUp to={55} suffix="%" />
                  </p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    of guests say waiting for the bill is their biggest dining
                    frustration
                  </p>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* ── Core features ────────────────────────────────── */}
      <section className="py-20 md:py-28">
        <div className="mx-auto max-w-6xl px-4 md:px-12">
          <SectionHead
            eyebrow="Core features"
            title="Everything you need to serve confidently"
            sub="Professional tools designed for cafés, dine-ins and multi-outlet restaurants."
          />
          <Reveal delay={100} className="mt-4 text-center">
            <Link
              href="/features"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
            >
              View all features <ArrowRight className="h-4 w-4" />
            </Link>
          </Reveal>
          <Reveal delay={150} className="mt-12">
            <FeatureShowcase />
          </Reveal>
        </div>
      </section>

      {/* ── Platform overview ────────────────────────────── */}
      <section className="bg-secondary/50 py-20 md:py-28">
        <div className="mx-auto max-w-6xl px-4 md:px-12">
          <SectionHead
            eyebrow="Platform overview"
            title="See your restaurant OS in action"
            sub="Explore a real-time dashboard that brings orders, kitchen, staff and sales together in one clear view."
          />
          <Reveal delay={120} className="mt-8 flex flex-wrap justify-center gap-3">
            <PillCta href="/features">
              Explore features
              <ArrowRight className="h-4 w-4" />
            </PillCta>
            <PillCta href="/merchant/overview" variant="ink">
              Try the live demo
            </PillCta>
          </Reveal>
          <Reveal delay={200} y={40} className="mt-14">
            <DashboardMockup className="mx-auto max-w-5xl" />
          </Reveal>
          <div className="mt-14 grid gap-4 md:grid-cols-3">
            {[
              {
                icon: UtensilsCrossed,
                lead: "All your data in one place:",
                body: "Orders, menu, staff, sessions and payments — one source of truth for the whole floor.",
              },
              {
                icon: Zap,
                lead: "Make service faster:",
                body: "Tickets reach the kitchen instantly and statuses flow back — no runners, no shouting.",
              },
              {
                icon: LayoutDashboard,
                lead: "Built for better focus:",
                body: "Clean interfaces tuned per role — guest, kitchen, floor and owner each see only what they need.",
              },
            ].map((c, i) => (
              <Reveal key={c.lead} delay={i * 120}>
                <div className="h-full rounded-3xl border bg-card p-7 shadow-sm">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-ink text-brand-lavender">
                    <c.icon className="h-5 w-5" />
                  </span>
                  <p className="mt-5 text-lg leading-relaxed">
                    <span className="font-display font-bold">{c.lead}</span>{" "}
                    <span className="text-muted-foreground">{c.body}</span>
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works ─────────────────────────────────── */}
      <section className="scroll-mt-24 py-20 md:py-28" id="how-it-works">
        <div className="mx-auto max-w-6xl px-4 md:px-12">
          <SectionHead
            eyebrow="How it works"
            title="Go live in minutes"
            sub="Print your QR codes, open the dashboard, and take your first digital order — the same day."
          />
          <Reveal delay={120} className="mt-8 flex flex-wrap justify-center gap-3">
            <span className="flex items-center gap-2 rounded-full border bg-card px-4 py-2 text-sm font-semibold shadow-sm">
              <ShieldCheck className="h-4 w-4 text-success" /> 100% contactless
              ordering
            </span>
            <span className="flex items-center gap-2 rounded-full border bg-card px-4 py-2 text-sm font-semibold shadow-sm">
              <Timer className="h-4 w-4 text-primary" /> 2 minutes from scan to
              kitchen
            </span>
          </Reveal>
          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {[
              {
                icon: ScanLine,
                n: "01",
                t: "Guests scan the table QR",
                d: "The menu opens in their browser instantly — no app, no account, no waiting for a waiter.",
              },
              {
                icon: ChefHat,
                n: "02",
                t: "Orders route to your KDS",
                d: "Items land on the right kitchen station with timers. Floor staff see requests and bills live.",
              },
              {
                icon: CreditCard,
                n: "03",
                t: "Pay, serve & review",
                d: "Guests pay by UPI or at the counter, track their order, and leave feedback on the receipt.",
              },
            ].map((s, i) => (
              <Reveal key={s.n} delay={i * 140}>
                <div className="relative h-full overflow-hidden rounded-3xl border bg-card p-7 shadow-sm">
                  <span className="absolute -right-3 -top-5 font-display text-[7rem] font-extrabold leading-none text-secondary select-none">
                    {s.n}
                  </span>
                  <span className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                    <s.icon className="h-5 w-5" />
                  </span>
                  <p className="relative mt-5 text-xs font-bold uppercase tracking-widest text-muted-foreground">
                    Step {s.n}
                  </p>
                  <h3 className="relative mt-2 font-display text-xl font-bold">
                    {s.t}
                  </h3>
                  <p className="relative mt-2 text-sm leading-relaxed text-muted-foreground">
                    {s.d}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── Security & compliance ────────────────────────── */}
      <section className="bg-secondary/50 py-20 md:py-28">
        <div className="mx-auto grid max-w-6xl items-center gap-14 px-4 md:px-12 lg:grid-cols-2">
          <Reveal>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
              Security &amp; compliance
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
              Your data is protected at every level
            </h2>
            <div className="mt-7">
              <PillCta href="/demo" variant="ink">
                Get started now
                <ArrowRight className="h-4 w-4" />
              </PillCta>
            </div>
            <ul className="mt-9 space-y-4">
              {[
                "PCI-DSS compliant payment rails",
                "Role-based staff access control",
                "Privacy-first guest data — no sign-up",
                "Full audit log of every admin action",
              ].map((t) => (
                <li key={t} className="flex items-center gap-3">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-tint">
                    <ArrowRight className="h-3.5 w-3.5 text-brand-tint-foreground" />
                  </span>
                  <span className="font-medium text-foreground/85">{t}</span>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={150}>
            <div className="relative mx-auto flex max-w-md items-center justify-center rounded-3xl border bg-card p-14 shadow-sm">
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 rounded-3xl [background:radial-gradient(24rem_16rem_at_50%_30%,var(--color-brand-tint),transparent_75%)]"
              />
              <div className="relative animate-float-y">
                <svg viewBox="0 0 120 140" className="h-56 w-48 drop-shadow-xl">
                  <defs>
                    <linearGradient id="shieldg" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3b2bd4" />
                      <stop offset="100%" stopColor="#1b089b" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M60 6 L108 24 V72 C108 104 88 126 60 136 C32 126 12 104 12 72 V24 Z"
                    fill="url(#shieldg)"
                  />
                  <path
                    d="M60 14 L100 29 V71 C100 99 82 119 60 128 C38 119 20 99 20 71 V29 Z"
                    fill="white"
                    opacity="0.08"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="flex h-20 w-20 items-center justify-center rounded-2xl bg-white shadow-lg">
                    <LogoMark variant="light" className="h-11" />
                  </span>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── Use cases ────────────────────────────────────── */}
      <section className="py-20 md:py-28">
        <div className="mx-auto max-w-6xl px-4 md:px-12">
          <SectionHead
            eyebrow="Use cases"
            title="Who Servora is built for"
          />
          <div className="mt-12 grid gap-5 sm:grid-cols-2">
            {[
              {
                t: "Cafés & QSRs",
                d: "Turn tables faster — guests reorder from their phone instead of joining a counter queue.",
                s: "+32%",
                sl: "Faster table turnover at peak hours",
                g: "from-[#c9befd] via-brand-tint to-[#fde8d8]",
              },
              {
                t: "Fine dining",
                d: "Courses, notes and pacing sync straight to the kitchen — service stays quiet and precise.",
                s: "Real-time",
                sl: "Course & station sync",
                g: "from-[#a8e6c8] via-[#e4f7ec] to-[#f3ffe9]",
              },
              {
                t: "Cloud kitchens",
                d: "Manage every brand and outlet from one dashboard with per-kitchen ticket routing.",
                s: "10+",
                sl: "Outlets managed from a single dashboard",
                g: "from-[#ffd9a8] via-[#ffeeda] to-[#fde3e3]",
              },
              {
                t: "Food courts & bars",
                d: "Handle rush-hour volume — orders and UPI payments flow in without crowding the counter.",
                s: "Up to 2X",
                sl: "More orders served at peak",
                g: "from-[#ffc9d6] via-[#ffe4ec] to-[#e8e1ff]",
              },
            ].map((c, i) => (
              <Reveal key={c.t} delay={(i % 2) * 120}>
                <div
                  className={cn(
                    "rounded-3xl bg-gradient-to-br p-1.5 shadow-sm",
                    c.g,
                  )}
                >
                  <div className="flex h-full flex-col rounded-[1.35rem] bg-white/65 p-7 backdrop-blur-xl">
                    <h3 className="font-display text-xl font-bold">{c.t}</h3>
                    <p className="mt-2 max-w-md text-sm leading-relaxed text-foreground/70">
                      {c.d}
                    </p>
                    <p className="mt-8 font-display text-3xl font-extrabold tracking-tight">
                      {c.s}
                    </p>
                    <p className="mt-1 text-sm text-foreground/70">{c.sl}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── Founder quote + mini stats ───────────────────── */}
      <section className="border-y bg-secondary/50 py-20 md:py-24">
        <div className="mx-auto max-w-4xl px-4 text-center md:px-12">
          <Reveal>
            <div className="mx-auto flex max-w-md items-center justify-between rounded-full border bg-card p-1.5 pl-5 text-xs font-semibold text-muted-foreground shadow-sm">
              <span>10,000+ orders served</span>
              <span>4.9 rating</span>
              <span className="rounded-full bg-primary px-3 py-1.5 text-primary-foreground">
                Live sync
              </span>
            </div>
            <blockquote className="mt-10 font-display text-2xl font-bold leading-snug tracking-tight sm:text-3xl lg:text-4xl">
              “We built Servora so a single scan replaces the chaos of a busy
              Friday night.”
            </blockquote>
            <p className="mt-6 text-sm font-semibold text-muted-foreground">
              Founder &amp; CEO, Servora
            </p>
          </Reveal>
        </div>
      </section>

      {/* ── Integrations ─────────────────────────────────── */}
      <section className="py-20 md:py-28">
        <div className="mx-auto max-w-6xl px-4 md:px-12">
          <SectionHead
            eyebrow="Integrations"
            title="Connect with the tools you already use"
            sub="Payments, messaging, delivery and accounting — Servora plugs into the stack Indian restaurants run on."
          />
          <Reveal delay={120} className="mt-7 text-center">
            <Link
              href="/features"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
            >
              Explore all integrations <ArrowRight className="h-4 w-4" />
            </Link>
          </Reveal>
          <Reveal delay={180}>
            <div className="mx-auto mt-12 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                "UPI",
                "Razorpay",
                "Paytm",
                "PhonePe",
                "WhatsApp",
                "Google Maps",
                "Swiggy",
                "Zomato",
              ].map((n) => (
                <div
                  key={n}
                  className="flex h-20 items-center justify-center rounded-2xl border bg-card font-display text-lg font-bold text-foreground/70 shadow-sm transition-colors hover:border-primary/40 hover:text-primary"
                >
                  {n}
                </div>
              ))}
            </div>
            <p className="mt-6 text-center text-sm text-muted-foreground">
              100+ integrations available and growing
            </p>
          </Reveal>
        </div>
      </section>

      {/* ── Platform stats ───────────────────────────────── */}
      <section className="bg-secondary/50 py-20 md:py-28">
        <div className="mx-auto max-w-6xl px-4 md:px-12">
          <SectionHead
            eyebrow="Platform stats"
            title="Powering smoother service everywhere"
            sub="Live ordering, kitchen sync and UPI payments working together across India."
          />
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {[
              { v: 1200, s: "+", label: "Active venues", d: "Restaurants and cafés running Servora daily." },
              { v: 40, p: "₹", s: "Cr+", label: "Processed", d: "In guest payments settled to merchant accounts." },
              { v: 99.9, s: "%", dec: 1, label: "Platform uptime", d: "Reliable ordering through every rush hour." },
              { v: 15, s: "+", label: "Cities covered", d: "From metros to tier-3 food hubs across India." },
              { v: 1, s: "M+", label: "Orders / month", d: "QR orders flowing through kitchens every month." },
            ].map((s, i) => (
              <Reveal
                key={s.label}
                delay={i * 100}
                className={cn(i % 2 === 1 && "lg:translate-y-6")}
              >
                <div className="h-full rounded-3xl border bg-card p-6 shadow-sm">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    {s.label}
                  </p>
                  <p className="mt-3 font-display text-4xl font-extrabold tracking-tight">
                    <CountUp
                      to={s.v}
                      prefix={s.p}
                      suffix={s.s}
                      decimals={s.dec ?? 0}
                    />
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                    {s.d}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ─────────────────────────────────── */}
      <section className="py-20 md:py-28">
        <div className="mx-auto max-w-6xl px-4 md:px-12">
          <SectionHead
            eyebrow="Testimonials"
            title="What restaurant teams say about Servora"
          />
          <Reveal delay={100} className="mt-7 flex flex-wrap justify-center gap-3">
            {["4.9/5 Rating", "75+ testimonials", "10K+ orders community"].map(
              (t) => (
                <span
                  key={t}
                  className="rounded-full border bg-card px-4 py-2 text-sm font-semibold shadow-sm"
                >
                  {t}
                </span>
              ),
            )}
          </Reveal>
        </div>
        <Reveal delay={180}>
          <Testimonials />
        </Reveal>
        <Reveal delay={220} className="mt-12 text-center">
          <PillCta href="/demo" variant="ink">
            Get started today
          </PillCta>
        </Reveal>
      </section>

      {/* ── Pricing ──────────────────────────────────────── */}
      <section className="bg-secondary/50 py-20 md:py-28" id="pricing">
        <div className="mx-auto max-w-6xl px-4 md:px-12">
          <SectionHead
            eyebrow="Subscription plans"
            title="Transparent pricing without hidden fees"
          />
          <Reveal delay={150}>
            <PricingBlock />
          </Reveal>
        </div>
      </section>

      {/* ── FAQ ──────────────────────────────────────────── */}
      <section className="py-20 md:py-28">
        <div className="mx-auto max-w-6xl px-4 md:px-12">
          <SectionHead
            eyebrow="FAQ"
            title="Frequently asked questions"
            sub="Find quick answers to common questions about the platform, pricing, and security."
          />
          <Reveal delay={150} className="mt-12">
            <FaqBlock />
          </Reveal>
        </div>
      </section>

      {/* ── CTA band ─────────────────────────────────────── */}
      <section className="px-4 pb-24 md:px-12">
        <Reveal>
          <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[2.5rem] bg-ink px-6 py-20 text-center text-ink-foreground md:py-28">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 [background:radial-gradient(40rem_20rem_at_50%_-20%,rgb(161_149_251/0.28),transparent_70%)]"
            />
            <div className="relative">
              <h2 className="mx-auto max-w-2xl font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
                Ready to serve smarter?
              </h2>
              <p className="mx-auto mt-4 max-w-lg text-ink-muted">
                Join the restaurants using QR ordering and live kitchen sync to
                turn tables faster and serve happier guests.
              </p>
              <div className="mt-9 flex flex-wrap justify-center gap-3">
                <PillCta href="/demo" variant="white">
                  Start free trial
                </PillCta>
                <Link
                  href="/q/svqr_k7Xm2pQ9vL4nR8tB"
                  className="inline-flex h-12 items-center gap-2 rounded-full border border-ink-border px-7 text-[15px] font-semibold text-ink-foreground transition-all hover:bg-white/10 active:scale-[0.97]"
                >
                  Try the live demo
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
