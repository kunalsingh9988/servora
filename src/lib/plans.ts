/**
 * The plan catalog — single source of truth for marketing, signup and
 * entitlements. Amounts are owner-approved (Feb 2026) and stored in paise
 * per month, per workspace, within the included outlet/point limits.
 *
 * Positioning: flat subscription, zero commission on orders. Indian market
 * comparables at time of pricing: uEngage ~₹1,833/mo + 2% per order +
 * ₹20k setup; Petpooja QR bundles effectively ₹1,000-2,500/mo; Retova
 * QR-only ₹899/mo. Servora includes the KDS and waiter panel that pure
 * QR-menu tools charge extra for.
 */
export type PlanSlug = "pilot" | "starter" | "growth";

export interface PlanDef {
  slug: PlanSlug;
  name: string;
  monthlyPaise: number;
  includedPoints: number;
  includedOutlets: number;
  /** lead-in line for the feature list of tiers above entry */
  includes: string | null;
  features: string[];
  popular?: boolean;
  tagline: string;
}

export const PLANS: PlanDef[] = [
  {
    slug: "pilot",
    name: "Pilot",
    monthlyPaise: 99900,
    includedPoints: 15,
    includedOutlets: 1,
    includes: null,
    tagline: "For single cafés going live with table ordering",
    features: [
      "Unlimited QR orders — zero commission",
      "Realtime kitchen display (KDS)",
      "Waiter panel",
      "Menu photos & sold-out control",
      "Pay-at-counter billing",
      "Daily sales reports",
    ],
  },
  {
    slug: "starter",
    name: "Starter",
    monthlyPaise: 199900,
    includedPoints: 25,
    includedOutlets: 2,
    includes: "Everything in Pilot, plus…",
    popular: true,
    tagline: "For busy restaurants that want payments at the table",
    features: [
      "Online payments — UPI & cards",
      "Menu variants & add-ons",
      "Staff roles & permissions",
      "Guest feedback & ratings",
      "Item & peak-hour analytics",
    ],
  },
  {
    slug: "growth",
    name: "Growth",
    monthlyPaise: 399900,
    includedPoints: 60,
    includedOutlets: 5,
    includes: "Everything in Starter, plus…",
    tagline: "For multi-outlet brands running everything centrally",
    features: [
      "Multi-outlet consolidated reports",
      "Offers & discount engine",
      "Dedicated onboarding & setup",
      "Priority WhatsApp support",
    ],
  },
];

export const planBySlug = (slug: string) =>
  PLANS.find((p) => p.slug === slug) ?? PLANS[1];

/** ₹999 — no decimals, Indian grouping */
export function formatPlanPrice(paises: number) {
  return `₹${(paises / 100).toLocaleString("en-IN")}`;
}
