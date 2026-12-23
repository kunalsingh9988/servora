import { ensureProvisioned } from "@/server/provision";
import { getTenantContext } from "@/server/tenant";
import { outletPoints, outletCategories, outletItems } from "@/server/merchant";
import { createServerSupabase } from "@/lib/supabase/server";
import { OnboardingWizard, type WizardData } from "@/components/merchant/onboarding-wizard";
import type { DietaryFlag } from "@/lib/types";

/**
 * Server gate: signed-in owners get the real setup wizard backed by their
 * tenant's rows; logged-out visitors see the sample-café checklist.
 */
export async function OnboardingGate({ fallback }: { fallback: React.ReactNode }) {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return <>{fallback}</>;

  await ensureProvisioned();
  const ctx = await getTenantContext();
  if (!ctx?.outlet) return <>{fallback}</>;

  const [points, categories, items] = await Promise.all([
    outletPoints(ctx.outlet.id),
    outletCategories(ctx.outlet.id),
    outletItems(ctx.outlet.id),
  ]);

  const initial: WizardData = {
    outletId: ctx.outlet.id,
    businessName: ctx.tenantName,
    points: points.map((p) => ({ id: p.id, label: p.label, type: p.type, seats: p.seats, qrToken: p.qrToken })),
    categories: categories.map((c) => ({ id: c.id, name: c.name, sortOrder: c.sortOrder })),
    items: items.map((i) => ({
      id: i.id,
      categoryId: i.categoryId,
      name: i.name,
      description: i.description,
      pricePaise: i.pricePaise,
      dietary: i.dietary as DietaryFlag,
      imagePath: i.imageUrl
        ? i.imageUrl.split("/menu-images/")[1] ?? null
        : null,
    })),
  };

  // resume point: furthest step with data already in place
  const step =
    points.length === 0 ? 1 : categories.length === 0 ? 2 : items.length === 0 ? 3 : points.every((p) => p.qrToken) ? 5 : 5;

  return <OnboardingWizard initial={initial} step={points.length === 0 && categories.length === 0 && items.length === 0 ? 0 : step} />;
}
