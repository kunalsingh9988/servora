import type {
  AuditLog,
  Plan,
  Subscription,
  SupportTicket,
} from "@/lib/types";
import { DEMO_TENANT_ID } from "@/lib/constants";
import { PLANS } from "@/lib/plans";

const mins = (n: number) => new Date(Date.now() - n * 60_000).toISOString();
const days = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString();

/**
 * Plan catalog mirrors the owner-approved source of truth in
 * `@/lib/plans` — amounts are real and published. Kept in the fixtures
 * shape (Plan type) for the demo accessors and admin surfaces.
 */
export const plans: Plan[] = PLANS.map((p) => ({
  slug: p.slug,
  name: p.name,
  monthlyPaise: p.monthlyPaise,
  includedPoints: p.includedPoints,
  includedOutlets: p.includedOutlets,
  features: [...(p.includes ? [p.includes.replace(", plus…", "")] : []), ...p.features],
}));

export const subscriptions: Subscription[] = [
  {
    tenantId: DEMO_TENANT_ID,
    tenantName: "Brew & Bloom Café",
    planSlug: "pilot",
    state: "TRIAL",
    trialEndsAt: days(68),
  },
  {
    tenantId: "tnt_tandoori",
    tenantName: "Tandoori Nights",
    planSlug: "pilot",
    state: "TRIAL",
    trialEndsAt: days(54),
  },
  {
    tenantId: "tnt_suites",
    tenantName: "Lakeview Suites",
    planSlug: "pilot",
    state: "TRIAL",
    trialEndsAt: days(40),
    override: { reason: "Hotel features gated until B1", expiresAt: days(90) },
  },
];

export const auditLogs: AuditLog[] = [
  { id: "au_01", tenantName: "Brew & Bloom Café", actor: "Kunal Singh", action: "menu.item.published", target: "Paneer Tikka Sandwich", at: mins(12) },
  { id: "au_02", tenantName: "Brew & Bloom Café", actor: "Priya Verma", action: "refund.requested", target: "#1034 · ₹126.00", at: mins(25), metadata: "Partial refund" },
  { id: "au_03", tenantName: "Brew & Bloom Café", actor: "Priya Verma", action: "menu.item.sold_out", target: "Kokum Cooler", at: mins(95) },
  { id: "au_04", tenantName: "Brew & Bloom Café", actor: "Kunal Singh", action: "staff.invited", target: "arjun@brewbloom.example (Waiter)", at: mins(320) },
  { id: "au_05", tenantName: "Brew & Bloom Café", actor: "System", action: "qr.rotated", target: "Table 4", at: mins(1400) },
  { id: "au_06", actor: "Platform Admin", action: "entitlement.granted", target: "Brew & Bloom Café — Pilot plan", at: mins(4300), metadata: "Pilot cohort #1" },
  { id: "au_07", actor: "Platform Admin", action: "business.approved", target: "Tandoori Nights", at: mins(6000) },
  { id: "au_08", tenantName: "Brew & Bloom Café", actor: "Priya Verma", action: "session.closed", target: "Table 3", at: mins(170) },
];

export const supportTickets: SupportTicket[] = [
  { id: "st_01", tenantName: "Brew & Bloom Café", subject: "Printer paper size for QR sheets?", priority: "LOW", status: "RESOLVED", assignee: "Support", createdAt: mins(2600) },
  { id: "st_02", tenantName: "Tandoori Nights", subject: "Need GST split on receipts", priority: "NORMAL", status: "IN_PROGRESS", assignee: "Support", createdAt: mins(900) },
  { id: "st_03", tenantName: "Lakeview Suites", subject: "Room service onboarding timeline", priority: "HIGH", status: "OPEN", createdAt: mins(140) },
];
