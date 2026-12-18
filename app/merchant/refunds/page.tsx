import type { Metadata } from "next";
import { Undo2 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ProfileGate } from "@/components/merchant/profile-gate";
import { EmptyState } from "@/components/merchant/empty-state";
import { demo } from "@/server/demo";
import { formatINR } from "@/lib/money";
import { formatDateTime } from "@/lib/dates";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const stateVariant = {
  REQUESTED: "warning",
  PENDING: "secondary",
  PROCESSED: "success",
  FAILED: "destructive",
} as const;

export const metadata: Metadata = { title: "Refunds" };

export default function RefundsPage() {
  return (
    <>
      <PageHeader
        title="Refunds"
        description="Refunds are capped at the captured amount, need manager permission, and only count once the provider confirms"
      >
        <Button>
          <Undo2 className="h-4 w-4" /> New refund
        </Button>
      </PageHeader>
      <ProfileGate
        empty={
          <EmptyState
            icon={Undo2}
            title="No refunds yet"
            body="Refund requests — capped at the captured amount and manager-approved — will appear here."
          />
        }
      >
      <div className="rounded-xl border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Refund</TableHead>
              <TableHead>Order</TableHead>
              <TableHead>Reason</TableHead>
              <TableHead>Requested by</TableHead>
              <TableHead>State</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="text-right">Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {demo.refunds.map((r) => (
              <TableRow key={r.id}>
                <TableCell className="font-mono text-xs">{r.id}</TableCell>
                <TableCell className="font-medium">{r.orderNumber}</TableCell>
                <TableCell className="max-w-[260px] text-muted-foreground">
                  {r.reason}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {r.requestedBy}
                </TableCell>
                <TableCell>
                  <Badge variant={stateVariant[r.state]}>{r.state}</Badge>
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {formatDateTime(r.createdAt)}
                </TableCell>
                <TableCell className="text-right font-semibold tabular-nums">
                  {formatINR(r.amountPaise, { exact: true })}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      </ProfileGate>
      <p className="mt-3 text-xs text-muted-foreground">
        Sum of refunds for a payment can never exceed its captured amount;
        concurrent submissions resolve to one refund via idempotency.
      </p>
    </>
  );
}
