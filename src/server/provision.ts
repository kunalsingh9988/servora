import { createServerSupabase } from "@/lib/supabase/server";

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
  const {
    data: { user },
  } = await supabase.auth.getUser();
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
  };
  const businessName = meta.business_name?.trim() || "My Restaurant";
  const outletName = meta.outlet_name?.trim() || "Main outlet";
  const city = meta.city?.trim() || null;

  // unique-enough slug: base + random suffix
  const slug = `${slugify(businessName)}-${crypto.randomUUID().slice(0, 6)}`;

  const { data: tenant, error: terr } = await supabase
    .from("tenants")
    .insert({ slug, trading_name: businessName, city })
    .select("id")
    .single();
  if (terr || !tenant) return null;

  const { error: merr } = await supabase
    .from("tenant_members")
    .insert({
      tenant_id: tenant.id,
      user_id: user.id,
      role: "OWNER",
      full_name: meta.owner_name?.trim() || null,
    });
  if (merr) return null;

  await supabase.from("outlets").insert({
    tenant_id: tenant.id,
    name: outletName,
    type: "RESTAURANT",
    city,
  });

  return tenant.id as string;
}
