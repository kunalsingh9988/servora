import type { Order, OrderItemSnapshot } from "@/lib/types";

export function mapOrder(o: {
  id: string;
  outlet_id: string;
  point_id: string | null;
  point_label: string;
  number: string;
  public_token: string;
  status: string;
  payment_status: string;
  payment_method: string;
  lines: unknown;
  subtotal_paise: number;
  tax_paise: number;
  total_paise: number;
  placed_at: string;
  guest_name: string | null;
}): Order {
  return {
    id: o.id,
    tenantId: "",
    outletId: o.outlet_id,
    sessionId: o.point_id ?? "",
    pointLabel: o.point_label,
    number: o.number,
    publicToken: o.public_token,
    status: o.status as Order["status"],
    paymentStatus: o.payment_status as Order["paymentStatus"],
    paymentMethod: o.payment_method as Order["paymentMethod"],
    items: o.lines as OrderItemSnapshot[],
    subtotalPaise: o.subtotal_paise,
    taxPaise: o.tax_paise,
    totalPaise: o.total_paise,
    placedAt: o.placed_at,
    version: 1,
    guestName: o.guest_name ?? undefined,
  };
}
