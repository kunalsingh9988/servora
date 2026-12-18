/**
 * Demo data access layer. Frontend-only milestone: every function returns
 * synthetic fixtures. When the backend lands these signatures map 1:1 to
 * /api/v1 route handlers (PRODUCT_SPEC §8).
 */
import {
  businesses,
  outlets,
  servicePoints,
  sessions,
  qrTokens,
} from "@/modules/tenancy/fixtures";
import { categories, menuItems } from "@/modules/menu/fixtures";
import { bills, orders } from "@/modules/orders/fixtures";
import { paymentAttempts, refunds } from "@/modules/payments/fixtures";
import { feedback, serviceRequests } from "@/modules/requests/fixtures";
import { staffMembers } from "@/modules/identity/fixtures";
import {
  auditLogs,
  plans,
  subscriptions,
  supportTickets,
} from "@/modules/subscriptions/fixtures";
import {
  ordersByHour,
  paymentMethodSplit,
  revenueSeries7d,
  todayKpis,
  topItems,
} from "@/modules/analytics/fixtures";
import {
  DEMO_OUTLET_ID,
  DEMO_SESSION_ID,
  DEMO_TENANT_ID,
} from "@/lib/constants";
import type { MenuItem, Order } from "@/lib/types";

export const demo = {
  business: businesses.find((b) => b.id === DEMO_TENANT_ID)!,
  outlet: outlets.find((o) => o.id === DEMO_OUTLET_ID)!,
  businesses,
  outlets,
  servicePoints,
  sessions,
  categories,
  menuItems,
  orders,
  bills,
  paymentAttempts,
  refunds,
  serviceRequests,
  feedback,
  staffMembers,
  plans,
  subscriptions,
  auditLogs,
  supportTickets,
  analytics: { revenueSeries7d, ordersByHour, topItems, paymentMethodSplit, todayKpis },
};

export function publishedMenu(outletId = DEMO_OUTLET_ID) {
  const cats = categories
    .filter((c) => c.outletId === outletId && c.published)
    .sort((a, b) => a.sortOrder - b.sortOrder);
  return cats.map((c) => ({
    category: c,
    items: menuItems.filter((i) => i.categoryId === c.id && i.published),
  }));
}

export function menuItem(id: string): MenuItem | undefined {
  return menuItems.find((i) => i.id === id && i.published);
}

export function orderByToken(token: string): Order | undefined {
  return orders.find((o) => o.publicToken === token);
}

export function sessionOrders(sessionId = DEMO_SESSION_ID) {
  return orders
    .filter((o) => o.sessionId === sessionId)
    .sort((a, b) => b.placedAt.localeCompare(a.placedAt));
}

export function sessionBill(sessionId = DEMO_SESSION_ID) {
  return bills.find((b) => b.sessionId === sessionId);
}

export function kitchenTickets() {
  const active = ["PLACED", "ACCEPTED", "PREPARING", "READY"];
  return orders.filter((o) => active.includes(o.status));
}

export type QrResolution =
  | { ok: true; pointLabel: string; sessionId: string; outletName: string }
  | { ok: false; reason: "INVALID" | "REVOKED" | "NO_SESSION" };

export function resolveQrToken(token: string): QrResolution {
  const qr = qrTokens[token];
  if (!qr) return { ok: false, reason: "INVALID" };
  if (qr.state === "REVOKED") return { ok: false, reason: "REVOKED" };
  const session = sessions.find(
    (s) => s.pointId === qr.pointId && s.state === "OPEN",
  );
  if (!session) return { ok: false, reason: "NO_SESSION" };
  const point = servicePoints.find((p) => p.id === qr.pointId)!;
  const outlet = outlets.find((o) => o.id === qr.outletId)!;
  return { ok: true, pointLabel: point.label, sessionId: session.id, outletName: outlet.name };
}
