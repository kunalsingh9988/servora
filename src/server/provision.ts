import { createServerSupabase } from "@/lib/supabase/server";
import { getServerUser } from "@/server/tenant";

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40) || "restaurant";

/**
 * First-login provisioning: creates the tenant, primary outlet and owner
 * membership from the details captured at signup (auth user metadata).
 * Idempotent — returns existing context when already provisioned.
 */
export async function ensureProvisioned() {
  const supabase = await createServerSupabase();
  // cached cookie read shared with the rest of the request — no roundtrip
  const user = await getServerUser();
  if (!user) return null;

  const { data: existing } = await supabase
    .from("tenant_members")
    .select("tenant_id")
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();
  if (existing) return existing.tenant_id as string;

  const meta = user.user_metadata as {
    owner_name?: string;
    business_name?: string;
    outlet_name?: string;
    city?: string;
    phone?: string;
    plan?: string;
  };
  const businessName = meta.business_name?.trim() || "My Restaurant";
  const outletName = meta.outlet_name?.trim() || "Main outlet";
  const city = meta.city?.trim() || null;

  // unique-enough slug: base + random suffix. The RPC is atomic and
  // security-definer — chained client inserts dead-end on RLS (a fresh
  // tenant can't pass the member SELECT that INSERT…RETURNING requires).
  const slug = `${slugify(businessName)}-${crypto.randomUUID().slice(0, 6)}`;

  const { data: tenantId, error } = await supabase.rpc("provision_tenant", {
    p_slug: slug,
    p_trading_name: businessName,
    p_city: city,
    p_outlet_name: outletName,
    p_owner_name: meta.owner_name?.trim() || null,
    p_phone: meta.phone?.trim() || null,
    p_plan: meta.plan?.trim() || "pilot",
  });
  if (error || !tenantId) return null;
  return tenantId as string;
}
