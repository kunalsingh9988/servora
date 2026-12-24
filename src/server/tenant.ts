import { cache } from "react";
import { createServerSupabase } from "@/lib/supabase/server";

export interface TenantContext {
  user: { id: string; email?: string };
  tenantId: string;
  tenantName: string;
  role: string;
  fullName: string | null;
  outlet: {
    id: string;
    name: string;
    type: string;
    city: string | null;
    acceptingOrders: boolean;
  } | null;
}

/**
 * Session user read from the auth cookie — no network roundtrip.
 * Display/routing decisions only: the real security boundary is RLS at
 * PostgREST, which validates the same token on every data query. Middleware
 * keeps the cookie fresh, so the access token here is valid in practice.
 * Deduped per request — layout, page and nested helpers share one read.
 */
export const getServerUser = cache(async () => {
  const supabase = await createServerSupabase();
  const {
    data: { session },
  } = await supabase.auth.getSession();
  return session?.user ?? null;
});

type MembershipRow = {
  tenant_id: string;
  role: string;
  full_name: string | null;
  tenants: {
    trading_name: string;
    outlets:
      | {
          id: string;
          name: string;
          type: string;
          city: string | null;
          accepting_orders: boolean;
          created_at: string;
        }[]
      | null;
  } | null;
};

/**
 * The signed-in user's tenant + primary outlet in ONE embedded roundtrip
 * (membership → tenant → outlets). Null when logged out — surfaces then
 * fall back to the sample-café fixtures for demo browsing.
 */
export const getTenantContext = cache(async (): Promise<TenantContext | null> => {
  const user = await getServerUser();
  if (!user) return null;

  const supabase = await createServerSupabase();
  const { data: membership } = await supabase
    .from("tenant_members")
    .select(
      "tenant_id, role, full_name, tenants(trading_name, outlets(id, name, type, city, accepting_orders, created_at))",
    )
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();
  if (!membership) return null;

  const row = membership as unknown as MembershipRow;
  const outlets = row.tenants?.outlets ?? [];
  const first = [...outlets].sort((a, b) => a.created_at.localeCompare(b.created_at))[0];

  return {
    user: { id: user.id, email: user.email },
    tenantId: row.tenant_id,
    tenantName: row.tenants?.trading_name ?? "Your restaurant",
    role: row.role,
    fullName: row.full_name,
    outlet: first
      ? {
          id: first.id,
          name: first.name,
          type: first.type,
          city: first.city,
          acceptingOrders: first.accepting_orders,
        }
      : null,
  };
});
