import { createServiceClient } from "@/lib/supabase/service";
import type { MenuCategory, MenuItem, Order, OrderItemSnapshot } from "@/lib/types";

/**
 * Guest-facing data access — service role, server only. The QR/order token
 * is the capability: a guest who holds it may read that menu or that order,
 * nothing else. No guest ever talks to Supabase directly.
 */

export interface ResolvedPoint {
  pointId: string;
  outletId: string;
  pointLabel: string;
  pointType: string;
  outletName: string;
  acceptingOrders: boolean;
}

export async function resolvePointByToken(token: string): Promise<ResolvedPoint | null> {
  const supabase = createServiceClient();
  const { data } = await supabase
    .from("service_points")
    .select("id, outlet_id, label, type, active, outlets(name, accepting_orders, status)")
    .eq("qr_token", token)
    .eq("active", true)
    .maybeSingle();
  if (!data) return null;
  const outlet = data.outlets as unknown as { name: string; accepting_orders: boolean; status: string } | null;
  if (!outlet || outlet.status !== "OPEN") return null;
  return {
    pointId: data.id,
    outletId: data.outlet_id,
    pointLabel: data.label,
    pointType: data.type,
    outletName: outlet.name,
    acceptingOrders: outlet.accepting_orders,
  };
}

export async function menuForOutlet(outletId: string) {
  const supabase = createServiceClient();
  const [{ data: cats }, { data: items }] = await Promise.all([
    supabase
      .from("menu_categories")
      .select("*")
      .eq("outlet_id", outletId)
      .eq("published", true)
      .order("sort_order"),
    supabase
      .from("menu_items")
      .select("*")
      .eq("outlet_id", outletId)
      .eq("published", true),
  ]);

  const imageUrl = (path: string | null) =>
    path
      ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/menu-images/${path}`
      : undefined;

  const categories: MenuCategory[] = (cats ?? []).map((c) => ({
    id: c.id,
    outletId: c.outlet_id,
    name: c.name,
    sortOrder: c.sort_order,
    published: c.published,
  }));
  const menuItems: MenuItem[] = (items ?? []).map((i) => ({
    id: i.id,
    outletId: i.outlet_id,
    categoryId: i.category_id,
    name: i.name,
    description: i.description,
    pricePaise: i.price_paise,
    dietary: i.dietary as MenuItem["dietary"],
    popular: i.popular,
    available: i.available,
    published: i.published,
    soldOut: i.sold_out,
    imageUrl: imageUrl(i.image_path),
  }));

  return categories
    .map((category) => ({
      category,
      items: menuItems.filter((i) => i.categoryId === category.id),
    }))
    .filter((s) => s.items.length > 0);
}

export async function menuItemById(id: string): Promise<MenuItem | null> {
  const supabase = createServiceClient();
  const { data: i } = await supabase
    .from("menu_items")
    .select("*")
    .eq("id", id)
    .eq("published", true)
    .maybeSingle();
  if (!i) return null;
  return {
    id: i.id,
    outletId: i.outlet_id,
    categoryId: i.category_id,
    name: i.name,
    description: i.description,
    pricePaise: i.price_paise,
    dietary: i.dietary as MenuItem["dietary"],
    popular: i.popular,
    available: i.available,
    published: i.published,
    soldOut: i.sold_out,
    imageUrl: i.image_path
      ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/menu-images/${i.image_path}`
      : undefined,
  };
}

/* ---------------------------------------------------------------- */

export interface OrderLineInput {
  itemId: string;
  qty: number;
  notes?: string;
}

export interface PlacedOrder {
  token: string;
  number: string;
  totalPaise: number;
}

const TAX_RATE = 0.05;

/**
 * Places an order server-side: re-quotes every line against the live menu
 * (the cart is never trusted), rejects unavailable/sold-out items, and
 * allocates the daily order number atomically.
 */
export async function placeOrder(params: {
  pointId: string;
  lines: OrderLineInput[];
  guestName?: string;
  paymentMethod: "COUNTER" | "ONLINE";
}): Promise<{ ok: true; order: PlacedOrder } | { ok: false; error: string }> {
  const supabase = createServiceClient();

  const { data: point } = await supabase
    .from("service_points")
    .select("id, outlet_id, label, active, outlets(accepting_orders, status)")
    .eq("id", params.pointId)
    .maybeSingle();
  if (!point || !point.active) return { ok: false, error: "This table is no longer active" };
  const outlet = point.outlets as unknown as { accepting_orders: boolean; status: string } | null;
  if (!outlet || outlet.status !== "OPEN" || !outlet.accepting_orders)
    return { ok: false, error: "This outlet isn't accepting orders right now" };

  if (params.lines.length === 0) return { ok: false, error: "Cart is empty" };

  // re-quote against the live menu
  const ids = [...new Set(params.lines.map((l) => l.itemId))];
  const { data: items } = await supabase
    .from("menu_items")
    .select("id, name, price_paise, available, sold_out, published")
    .in("id", ids)
    .eq("outlet_id", point.outlet_id);
  const byId = new Map((items ?? []).map((i) => [i.id, i]));

  const lines: OrderItemSnapshot[] = [];
  for (const l of params.lines) {
    const item = byId.get(l.itemId);
    if (!item || !item.published) return { ok: false, error: "An item in your cart no longer exists" };
    if (!item.available || item.sold_out)
      return { ok: false, error: `${item.name} is sold out — please remove it` };
    const qty = Math.max(1, Math.min(20, Math.floor(l.qty)));
    lines.push({
      itemId: item.id,
      name: item.name,
      qty,
      unitPricePaise: item.price_paise,
      options: [],
      notes: l.notes?.slice(0, 200),
      lineTotalPaise: item.price_paise * qty,
    });
  }

  const subtotal = lines.reduce((s, l) => s + l.lineTotalPaise, 0);
  const tax = Math.round(subtotal * TAX_RATE);
  const total = subtotal + tax;

  const { data: number } = await supabase.rpc("next_order_number", { o: point.outlet_id });
  const token = `ord_${crypto.randomUUID().replace(/-/g, "").slice(0, 24)}`;

  const { error } = await supabase.from("orders").insert({
    outlet_id: point.outlet_id,
    point_id: point.id,
    point_label: point.label,
    number: number ?? "#1001",
    public_token: token,
    status: "PLACED",
    payment_method: params.paymentMethod === "ONLINE" ? "ONLINE" : "PAY_AT_COUNTER",
    payment_status: params.paymentMethod === "ONLINE" ? "PENDING" : "PENDING",
    lines,
    subtotal_paise: subtotal,
    tax_paise: tax,
    total_paise: total,
    guest_name: params.guestName?.slice(0, 60) || null,
  });
  if (error) return { ok: false, error: "Couldn't place the order — please try again" };

  return { ok: true, order: { token, number: number ?? "#1001", totalPaise: total } };
}

/* ---------------------------------------------------------------- */

export async function orderByPublicToken(token: string): Promise<Order | null> {
  const supabase = createServiceClient();
  const { data: o } = await supabase
    .from("orders")
    .select("*")
    .eq("public_token", token)
    .maybeSingle();
  if (!o) return null;
  return {
    id: o.id,
    tenantId: "",
    outletId: o.outlet_id,
    sessionId: "",
    pointLabel: o.point_label,
    number: o.number,
    publicToken: o.public_token,
    status: o.status,
    paymentStatus: o.payment_status,
    paymentMethod: o.payment_method,
    items: o.lines as OrderItemSnapshot[],
    subtotalPaise: o.subtotal_paise,
    taxPaise: o.tax_paise,
    totalPaise: o.total_paise,
    placedAt: o.placed_at,
    version: 1,
    guestName: o.guest_name ?? undefined,
  };
}
