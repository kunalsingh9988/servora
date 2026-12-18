import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { BillStatusBadge } from "@/components/ops/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { demo } from "@/server/demo";
import { formatINR } from "@/lib/money";
import { timeAgo } from "@/lib/dates";

export const metadata: Metadata = { title: "Bills" };

export default function StaffBillsPage() {
  return (
    <>
      <PageHeader
        title="Open bills"
        description="Cash settlement requires explicit permission and is audited"
      />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {demo.bills.map((b) => (
          <Card key={b.id}>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <p className="font-display text-lg font-bold">{b.pointLabel}</p>
                <BillStatusBadge status={b.state} />
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                opened {timeAgo(b.openedAt)} · {b.orderIds.length} order
                {b.orderIds.length > 1 ? "s" : ""}
              </p>
              <dl className="mt-4 space-y-1.5 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Total</dt>
                  <dd className="tabular-nums">{formatINR(b.totalPaise, { exact: true })}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Paid</dt>
                  <dd className="tabular-nums text-success">
                    {formatINR(b.paidPaise, { exact: true })}
                  </dd>
                </div>
                <div className="flex justify-between border-t pt-1.5 font-semibold">
                  <dt>Balance</dt>
                  <dd className="tabular-nums">
                    {formatINR(b.totalPaise - b.paidPaise, { exact: true })}
                  </dd>
                </div>
              </dl>
              {b.state === "OPEN" && (
                <div className="mt-4 flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1">
                    Print
                  </Button>
                  <Button size="sm" className="flex-1">
                    Settle cash
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
}
