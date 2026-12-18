import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { SessionStatusBadge } from "@/components/ops/status-badge";
import { ProfileGate } from "@/components/merchant/profile-gate";
import { demo } from "@/server/demo";
import { formatINR } from "@/lib/money";
import { timeAgo } from "@/lib/dates";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Tables" };

export default function StaffTablesPage() {
  const points = demo.servicePoints.filter((p) => p.outletId === demo.outlet.id);
  const openRequests = demo.serviceRequests.filter(
    (r) => r.status === "OPEN" || r.status === "ACKNOWLEDGED" || r.status === "IN_PROGRESS",
  );

  return (
    <>
      <PageHeader
        title="Floor"
        description="Sanya Gupta · Tap a table for its session, orders and bill"
      />
      <ProfileGate
        empty={
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {points.map((p) => (
              <Card key={p.id} className="h-full">
                <CardContent className="p-4">
                  <p className="font-display text-base font-bold">{p.label}</p>
                  <p className="mt-4 text-xs text-muted-foreground">
                    Free — open a session to seat guests
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        }
      >
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {points.map((p) => {
          const session = demo.sessions.find((s) => s.id === p.sessionId && s.state === "OPEN");
          const bill = session && demo.bills.find((b) => b.sessionId === session.id);
          const reqCount = openRequests.filter((r) => r.pointLabel === p.label).length;
          const balance = bill ? bill.totalPaise - bill.paidPaise : 0;
          return (
            <Link key={p.id} href={session ? "/staff/bills" : "/staff/tables"}>
              <Card
                className={cn(
                  "h-full transition-shadow hover:shadow-md",
                  reqCount > 0 && "border-warning",
                  session && "border-primary/40",
                )}
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <p className="font-display text-base font-bold">{p.label}</p>
                    {reqCount > 0 && (
                      <Badge variant="warning">{reqCount} req</Badge>
                    )}
                  </div>
                  {session ? (
                    <div className="mt-2 space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <SessionStatusBadge status={session.state} />
                        <span className="text-muted-foreground">
                          {timeAgo(session.openedAt)}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {session.guests} guest{session.guests > 1 ? "s" : ""}
                      </p>
                      {bill && (
                        <p className="text-sm font-semibold tabular-nums">
                          {balance > 0
                            ? `${formatINR(balance, { exact: true })} due`
                            : "Settled"}
                        </p>
                      )}
                    </div>
                  ) : (
                    <p className="mt-4 text-xs text-muted-foreground">
                      Free — open a session to seat guests
                    </p>
                  )}
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
      </ProfileGate>
    </>
  );
}
