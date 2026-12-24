import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { SessionStatusBadge } from "@/components/ops/status-badge";
import { PointsManager } from "@/components/merchant/points-manager";
import { getTenantContext, getServerUser } from "@/server/tenant";
import { ProvisioningState } from "@/components/merchant/provisioning-state";
import { outletPoints } from "@/server/merchant";
import { demo } from "@/server/demo";
import { timeAgo } from "@/lib/dates";

export const metadata: Metadata = { title: "Service points" };
export const dynamic = "force-dynamic";

export default async function ServicePointsPage() {
  const [ctx, user] = await Promise.all([getTenantContext(), getServerUser()]);

  if (ctx?.outlet) {
    const points = await outletPoints(ctx.outlet.id);
    return (
      <>
        <PageHeader
          title="Service points"
          description="Tables, counters and rooms — each with its own QR identity"
        />
        <PointsManager outletId={ctx.outlet.id} initialPoints={points} />
      </>
    );
  }

  const points = demo.servicePoints.filter((p) => p.outletId === demo.outlet.id);
  if (user) return <ProvisioningState />;

  return (
    <>
      <PageHeader
        title="Service points"
        description="Tables, counters and rooms — a point can host only one open session"
      >
        <Button>
          <Plus className="h-4 w-4" /> Add point
        </Button>
      </PageHeader>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {points.map((p) => {
          const session = demo.sessions.find((s) => s.id === p.sessionId);
          return (
            <Card key={p.id}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <p className="font-display text-base font-bold">{p.label}</p>
                  <Badge variant="muted">{p.type.toLowerCase()}</Badge>
                </div>
                <div className="mt-3 flex items-center justify-between text-sm">
                  {session ? (
                    <>
                      <SessionStatusBadge status={session.state} />
                      <span className="text-xs text-muted-foreground">
                        {session.guests} guest{session.guests > 1 ? "s" : ""} ·{" "}
                        opened {timeAgo(session.openedAt)}
                        {session.requiresPin && " · PIN"}
                      </span>
                    </>
                  ) : (
                    <span className="text-xs text-muted-foreground">No active session</span>
                  )}
                </div>
                {!session && (
                  <Button variant="outline" size="sm" className="mt-3 w-full">
                    Open session
                  </Button>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </>
  );
}
