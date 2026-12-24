"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ChefHat,
  CircleHelp,
  ClipboardList,
  QrCode,
  ReceiptText,
  Rocket,
  Sparkles,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useSession } from "@/lib/use-session";
import { useAuthIdentity } from "@/lib/use-auth-identity";
import { cn } from "@/lib/utils";

type Step = {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  body: string;
  /** css selector to spotlight; undefined/absent target → centered bubble */
  target?: string;
};

const steps: Step[] = [
  {
    icon: Sparkles,
    title: "Welcome to Servora",
    body: "Here's the whole system in one line: guests scan a table QR → order from their phone → your kitchen prepares → you track everything from this dashboard. Let's walk through it.",
  },
  {
    icon: ClipboardList,
    title: "Everything starts with setup",
    target: 'a[href="/merchant/onboarding"]',
    body: "The launch checklist is your first stop — add tables, categories and dishes with photos. When you finish, print-ready QR codes generate automatically.",
  },
  {
    icon: UtensilsCrossed,
    title: "Your menu is always editable",
    target: 'a[href="/merchant/menu"]',
    body: "Add dishes, change prices, mark items sold-out — updates hit your guests' phones instantly. No reprinting, no waiting.",
  },
  {
    icon: QrCode,
    title: "QRs connect tables to guests",
    target: 'a[href="/merchant/qr"]',
    body: "One QR per table — print and place them. Scanning one opens your live menu for that exact table, no app install, no account.",
  },
  {
    icon: ReceiptText,
    title: "Orders land here in realtime",
    target: 'a[href="/merchant/orders"]',
    body: "The moment a guest places an order it appears here — usually in under a second. Accept it and the guest watches the progress live on their phone.",
  },
  {
    icon: ChefHat,
    title: "The kitchen runs on its own screen",
    body: "Open the Kitchen display on any tablet near the pass — tickets arrive live, cooks tap to accept and bump. Waiters get a floor view at the Staff panel. Both links live on your /demo page.",
  },
  {
    icon: Rocket,
    title: "You're 5 minutes from live",
    body: "Set up tables and menu now, scan your first QR, place a test order — watch it travel through the whole system. Ready?",
  },
];

const pad = 10; // spotlight breathing room around the target

export function ProductTour() {
  const router = useRouter();
  const session = useSession();
  const identity = useAuthIdentity();
  const [active, setActive] = useState(false);
  const [step, setStep] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const [viewport, setViewport] = useState({ w: 0, h: 0 });
  const rafRef = useRef<number>(0);

  // first-run trigger: signed-in owner who never completed/skipped the tour
  useEffect(() => {
    if (!session?.user) return;
    if (session.user.user_metadata?.dashboard_tour_done) return;
    const t = setTimeout(() => setActive(true), 1400);
    return () => clearTimeout(t);
  }, [session]);

  // manual replay: any surface can dispatch "servora:tour"
  useEffect(() => {
    const start = () => {
      setStep(0);
      setActive(true);
    };
    window.addEventListener("servora:tour", start);
    return () => window.removeEventListener("servora:tour", start);
  }, []);

  const measure = useCallback(() => {
    const target = steps[step].target;
    const el = target ? document.querySelector(target) : null;
    const visible = el && el.getClientRects().length > 0;
    setRect(visible ? el.getBoundingClientRect() : null);
    setViewport({ w: window.innerWidth, h: window.innerHeight });
  }, [step]);

  // continuous repositioning — the shell scrolls its own containers
  useEffect(() => {
    if (!active) return;
    const loop = () => {
      measure();
      rafRef.current = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(rafRef.current);
  }, [active, measure]);

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") finish();
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft" && step > 0) setStep(step - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  function persist() {
    const supabase = createClient();
    void supabase.auth.updateUser({ data: { dashboard_tour_done: true } });
  }

  function finish() {
    persist();
    setActive(false);
  }

  function next() {
    if (step < steps.length - 1) setStep(step + 1);
    else {
      finish();
      router.push("/merchant/onboarding");
    }
  }

  if (!active) return null;

  const current = steps[step];
  const last = step === steps.length - 1;

  // bubble placement: right of sidebar targets, centered otherwise —
  // clamped into the viewport with a 16px margin.
  const bw = Math.min(380, viewport.w - 32);
  let bx = (viewport.w - bw) / 2;
  let by = viewport.h * 0.28;
  let arrow: "left" | "top" | null = null;
  if (rect) {
    const right = rect.right + pad + 18;
    if (right + bw + 16 < viewport.w) {
      bx = right;
      by = Math.max(16, Math.min(rect.top + rect.height / 2 - 40, viewport.h - 260));
      arrow = "left";
    } else {
      // fall back below the target
      bx = Math.max(16, Math.min(rect.left, viewport.w - bw - 16));
      by = Math.min(rect.bottom + pad + 14, viewport.h - 280);
      arrow = "top";
    }
  }

  const Icon = current.icon;

  return (
    <div className="fixed inset-0 z-[100]" role="dialog" aria-modal="true" aria-label="Product tour">
      {/* dimmed backdrop with a spotlight hole punched around the target */}
      {rect ? (
        <div
          className="absolute rounded-xl transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            left: rect.left - pad,
            top: rect.top - pad,
            width: rect.width + pad * 2,
            height: rect.height + pad * 2,
            boxShadow: "0 0 0 9999px rgba(12, 6, 40, 0.62)",
          }}
        >
          {/* pulsing ring drawing the eye to the target */}
          <div className="absolute inset-0 animate-ping rounded-xl border-2 border-brand-lavender/70 [animation-duration:1.6s]" />
          <div className="absolute inset-0 rounded-xl border-2 border-brand-lavender/90" />
        </div>
      ) : (
        <div className="absolute inset-0 bg-[rgba(12,6,40,0.62)] transition-opacity" />
      )}

      {/* the animated bubble */}
      <div
        key={step}
        className="absolute transition-[left,top] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{ left: bx, top: by, width: bw }}
      >
        {arrow === "left" && (
          <span className="absolute -left-1.5 top-8 h-4 w-4 rotate-45 rounded-sm bg-card" />
        )}
        {arrow === "top" && (
          <span className="absolute -top-1.5 left-8 h-4 w-4 rotate-45 rounded-sm bg-card" />
        )}
        <div
          className="relative overflow-hidden rounded-2xl border border-border/60 bg-card shadow-2xl shadow-black/30"
          style={{ animation: "tour-pop 0.45s cubic-bezier(0.34, 1.56, 0.64, 1)" }}
        >
          <style>{`@keyframes tour-pop { from { opacity: 0; transform: scale(0.86) translateY(10px); } to { opacity: 1; transform: scale(1) translateY(0); } }`}</style>

          <div className="flex items-start gap-3.5 p-5 pb-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-indigo to-brand-lavender text-primary-foreground shadow-md shadow-primary/30">
              <Icon className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <p className="font-display text-[17px] font-bold leading-tight">
                  {step === 0 && identity?.ownerName
                    ? `Welcome, ${identity.ownerName.split(" ")[0]}`
                    : current.title}
                </p>
                <button
                  onClick={finish}
                  aria-label="Close tour"
                  className="-mr-1 -mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-muted-foreground/70 transition-colors hover:bg-muted hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted-foreground">
                {current.body}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between px-5 pb-4">
            {/* progress dots — the active one stretches */}
            <div className="flex items-center gap-1.5" aria-hidden>
              {steps.map((_, i) => (
                <span
                  key={i}
                  className={cn(
                    "h-1.5 rounded-full transition-all duration-300",
                    i === step ? "w-5 bg-primary" : i < step ? "w-1.5 bg-primary/50" : "w-1.5 bg-border",
                  )}
                />
              ))}
            </div>
            <div className="flex items-center gap-2">
              {step > 0 && (
                <button
                  onClick={() => setStep(step - 1)}
                  className="flex h-9 items-center gap-1 rounded-full px-3.5 text-[13px] font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Back
                </button>
              )}
              {step === 0 && (
                <button
                  onClick={finish}
                  className="flex h-9 items-center rounded-full px-3.5 text-[13px] font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  Skip tour
                </button>
              )}
              <button
                onClick={next}
                className="flex h-9 items-center gap-1.5 rounded-full bg-primary px-4.5 text-[13px] font-semibold text-primary-foreground shadow-md shadow-primary/25 transition-all hover:bg-primary/90 active:scale-[0.97]"
                style={{ paddingLeft: "1.1rem", paddingRight: "1.1rem" }}
              >
                {last ? "Start setup" : step === 0 ? "Show me" : "Next"}
                {last ? <Rocket className="h-3.5 w-3.5" /> : <ArrowRight className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Small replay affordance for empty states and headers. */
export function TourReplayButton({ className }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event("servora:tour"))}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-border/70 px-3.5 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary",
        className,
      )}
    >
      <CircleHelp className="h-3.5 w-3.5" />
      How Servora works
    </button>
  );
}
