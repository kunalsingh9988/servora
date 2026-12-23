import { createServerSupabase } from "@/lib/supabase/server";
import type { Order, ServicePoint, MenuCategory, MenuItem } from "@/lib/types";
import { mapOrder } from "@/lib/order-mapper";

/**
 * Merchant-facing reads — user-scoped server client, RLS enforced.
 * Every function takes the outlet id from the caller's tenant context.
 */

export async function outletOrders(outletId: string): Promise<Order[]> {
  const supabase = await createServerSupabase();
  const { data } = await supabase
    .from("orders")
    .select("*")
    .eq("outlet_id", outletId)
    .order("placed_at", { ascending: false })
    .limit(100);
  return (data ?? []).map(mapOrder);
}

export async function outletPoints(outletId: string): Promise<(ServicePoint & { qrToken: string | null; seats: number })[]> {
  const supabase = await createServerSupabase();
  const { data } = await supabase
    .from("service_points")
    .select("*")
    .eq("outlet_id", outletId)
    .order("created_at");
  return (data ?? []).map((p) => ({
    id: p.id,
    outletId: p.outlet_id,
    type: p.type as ServicePoint["type"],
    label: p.label,
    active: p.active,
    qrToken: p.qr_token,
    seats: p.seats,
  }));
}

export async function outletCategories(outletId: string): Promise<MenuCategory[]> {
  const supabase = await createServerSupabase();
  const { data } = await supabase
    .from("menu_categories")
    .select("*")
    .eq("outlet_id", outletId)
    .order("sort_order");
  return (data ?? []).map((c) => ({
    id: c.id,
    outletId: c.outlet_id,
    name: c.name,
    sortOrder: c.sort_order,
    published: c.published,
  }));
}

export async function outletItems(outletId: string): Promise<MenuItem[]> {
  const supabase = await createServerSupabase();
  const { data } = await supabase
    .from("menu_items")
    .select("*")
    .eq("outlet_id", outletId)
    .order("created_at");
  return (data ?? []).map(mapItem);
}

export function mapItem(i: {
  id: string;
  outlet_id: string;
  category_id: string;
  name: string;
  description: string;
  price_paise: number;
  dietary: string;
  image_path: string | null;
  popular: boolean;
  available: boolean;
  sold_out: boolean;
  published: boolean;
}): MenuItem {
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

