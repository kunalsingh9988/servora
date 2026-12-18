import type { Metadata } from "next";
import { CreditCard } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { PaymentStatusBadge } from "@/components/ops/status-badge";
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

export const metadata: Metadata = { title: "Payments" };

export default function PaymentsPage() {
  const captured = demo.paymentAttempts
    .filter((p) => p.state === "CAPTURED")
    .reduce((s, p) => s + p.amountPaise, 0);

  return (
    <>
      <PageHeader
        title="Payments"
        description="Verified provider events only — a browser redirect never marks an order paid"
      >
        <ProfileGate
          empty={
            <div className="rounded-lg bg-secondary px-4 py-2 text-sm">
              <span className="text-secondary-foreground/70">Captured: </span>
              <span className="font-display font-bold text-secondary-foreground">
                {formatINR(0)}
              </span>
            </div>
          }
        >
          <div className="rounded-lg bg-secondary px-4 py-2 text-sm">
            <span className="text-secondary-foreground/70">Captured: </span>
            <span className="font-display font-bold text-secondary-foreground">
              {formatINR(captured)}
            </span>
          </div>
        </ProfileGate>
      </PageHeader>

      <div className="mb-5 rounded-xl border border-warning/40 bg-warning/10 p-4 text-sm">
        <p className="font-semibold">Live payments disabled</p>
        <p className="mt-1 text-muted-foreground">
          Razorpay integration is wired behind a flag and stays OFF until your
          merchant account is approved. Pay-at-counter and cash settlement are
          available now.
        </p>
      </div>

      <ProfileGate
        empty={
          <EmptyState
            icon={CreditCard}
            title="No payments yet"
            body="Verified provider events will list here once guests pay. Pay-at-counter settlement is active for your workspace."
          />
        }
      >
      <div className="rounded-xl border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Attempt</TableHead>
              <TableHead>Provider</TableHead>
              <TableHead>Point</TableHead>
              <TableHead>State</TableHead>
              <TableHead>Provider ref</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="text-right">Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {demo.paymentAttempts.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="font-mono text-xs">{p.id}</TableCell>
                <TableCell>
                  <Badge variant={p.provider === "cash" ? "muted" : "secondary"}>
                    {p.provider}
                  </Badge>
                </TableCell>
                <TableCell>{p.pointLabel}</TableCell>
                <TableCell>
                  <PaymentStatusBadge status={p.state} />
                </TableCell>
                <TableCell className="font-mono text-xs text-muted-foreground">
                  {p.externalRef ?? "—"}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {formatDateTime(p.createdAt)}
                </TableCell>
                <TableCell className="text-right font-semibold tabular-nums">
                  {formatINR(p.amountPaise, { exact: true })}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      </ProfileGate>
    </>
  );
}
