import type { Metadata } from "next";
import { Building2, Plus } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { TenantStatusBadge } from "@/components/ops/status-badge";
import { demo } from "@/server/demo";

export const metadata: Metadata = { title: "Businesses" };

export default function BusinessesPage() {
  return (
    <>
      <PageHeader
        title="Businesses"
        description="Pilot cohort — suspension blocks new ordering but preserves receipts and refund access"
      >
        <Button>
          <Plus className="h-4 w-4" /> New business
        </Button>
      </PageHeader>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {demo.businesses.map((b) => {
          const outlets = demo.outlets.filter((o) => o.tenantId === b.id);
          const sub = demo.subscriptions.find((s) => s.tenantId === b.id);
          return (
            <Card key={b.id}>
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary text-secondary-foreground">
                      <Building2 className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="font-display text-base font-bold">{b.tradingName}</p>
                      <p className="text-xs text-muted-foreground">{b.legalName}</p>
                    </div>
                  </div>
                  <TenantStatusBadge status={b.status} />
                </div>
                <dl className="mt-4 space-y-1.5 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">City</dt>
                    <dd>{b.city}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Outlets</dt>
                    <dd>{outlets.length}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Plan</dt>
                    <dd>
                      <Badge variant="secondary">
                        {sub ? `${sub.planSlug} · ${sub.state.toLowerCase()}` : "none"}
                      </Badge>
                    </dd>
                  </div>
                </dl>
                <div className="mt-4 flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1">
                    View
                  </Button>
                  <Button variant="outline" size="sm" className="flex-1">
                    Extend pilot
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </>
  );
}
