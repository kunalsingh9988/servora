import type { Metadata } from "next";
import { Gem } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { demo } from "@/server/demo";
import { getTenantContext, getServerUser } from "@/server/tenant";
import { createServerSupabase } from "@/lib/supabase/server";
import { ProvisioningState } from "@/components/merchant/provisioning-state";
import { formatDate } from "@/lib/dates";

export const metadata: Metadata = { title: "Subscription" };
export const dynamic = "force-dynamic";

export default async function SubscriptionPage() {
  const [ctx, user] = await Promise.all([getTenantContext(), getServerUser()]);

  if (ctx?.outlet) {
    const supabase = await createServerSupabase();
    const { count } = await supabase
      .from("service_points")
      .select("id", { count: "exact", head: true })
      .eq("outlet_id", ctx.outlet.id);
    const used = count ?? 0;
    const included = 15;
    const pct = Math.min(100, Math.round((used / included) * 100));
    const { data: tenant } = await supabase
      .from("tenants")
      .select("status, created_at")
      .eq("id", ctx.tenantId)
      .single();
    const trialEnds = tenant?.created_at
      ? new Date(new Date(tenant.created_at).getTime() + 14 * 86400000).toISOString()
      : null;
    return (
      <>
        <PageHeader
          title="Subscription"
          description="Pilot entitlement granted by Servora — merchants can't modify their own plan"
        />
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Gem className="h-4 w-4" /> Starter plan
                </CardTitle>
                <Badge variant="secondary">{(tenant?.status ?? "TRIAL").toLowerCase()}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div>
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Service points</span>
                  <span>{used} / {included}</span>
                </div>
                <Progress value={pct} className="mt-1.5" />
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Included outlets</span>
                <span>1</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Trial ends</span>
                <span>{trialEnds ? formatDate(trialEnds) : "—"}</span>
              </div>
              <ul className="space-y-1.5 border-t pt-4">
                <li className="text-sm text-muted-foreground">· QR ordering for every table</li>
                <li className="text-sm text-muted-foreground">· Live kitchen board with realtime tickets</li>
                <li className="text-sm text-muted-foreground">· Menu with photos, sold-out control</li>
                <li className="text-sm text-muted-foreground">· Pay-at-counter workflow</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </>
    );
  }

  if (user) return <ProvisioningState />;

  return <DemoSubscription />;
}

function DemoSubscription() {
  const sub = demo.subscriptions.find((s) => s.tenantId === demo.business.id)!;
  const plan = demo.plans.find((p) => p.slug === sub.planSlug)!;
  const usedPoints = demo.servicePoints.length;
  const pct = Math.round((usedPoints / plan.includedPoints) * 100);

  return (
    <>
      <PageHeader
        title="Subscription"
        description="Pilot entitlement granted by Servora — merchants can't modify their own plan"
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-base">
                <Gem className="h-4 w-4" /> {plan.name} plan
              </CardTitle>
              <Badge variant="secondary">{sub.state}</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div>
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Service points</span>
                <span>
                  {usedPoints} / {plan.includedPoints}
                </span>
              </div>
              <Progress value={pct} className="mt-1.5" />
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Included outlets</span>
              <span>{plan.includedOutlets}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Trial ends</span>
              <span>{sub.trialEndsAt ? formatDate(sub.trialEndsAt) : "—"}</span>
            </div>
            <ul className="space-y-1.5 border-t pt-4">
              {plan.features.map((f) => (
                <li key={f} className="text-sm text-muted-foreground">
                  · {f}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Billing</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <p>
              Pilot billing is handled manually — no auto-debit, no surprise
              charges. You&apos;ll get an invoice and an extension notice before the
              trial ends.
            </p>
            <p>
              Food-order payments are separate from platform billing and always
              settle to your own provider account.
            </p>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
