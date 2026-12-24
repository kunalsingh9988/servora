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

/** Signed-in user without the tenant join — distinguishes "signed in but
 * not provisioned yet" from "logged-out demo visitor" on server pages. */
export async function getServerUser() {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

/**
 * The signed-in user's tenant + primary outlet. Null when logged out —
 * surfaces then fall back to the sample-café fixtures for demo browsing.
 */
export async function getTenantContext(): Promise<TenantContext | null> {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: membership } = await supabase
    .from("tenant_members")
    .select("tenant_id, role, full_name, tenants(trading_name)")
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();
  if (!membership) return null;

  const { data: outlet } = await supabase
    .from("outlets")
    .select("id, name, type, city, accepting_orders")
    .eq("tenant_id", membership.tenant_id)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  const tenantsRel = membership.tenants as unknown as { trading_name: string } | null;

  return {
    user: { id: user.id, email: user.email },
    tenantId: membership.tenant_id,
    tenantName: tenantsRel?.trading_name ?? "Your restaurant",
    role: membership.role,
    fullName: membership.full_name,
    outlet: outlet
      ? {
          id: outlet.id,
          name: outlet.name,
          type: outlet.type,
          city: outlet.city,
          acceptingOrders: outlet.accepting_orders,
        }
      : null,
  };
}
