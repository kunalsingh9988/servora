import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { PaymentStatusBadge } from "@/components/ops/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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

export const metadata: Metadata = { title: "Platform payments" };

export default function AdminPaymentsPage() {
  const flagged = demo.paymentAttempts.filter((p) => p.state === "FAILED" || p.state === "EXPIRED");
  return (
    <>
      <PageHeader
        title="Payments"
        description="Platform-wide attempt review — mismatches, late captures and reconciliation"
      />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Mismatch queue</p>
            <p className="mt-1 font-display text-2xl font-bold">0</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Failed / expired today</p>
            <p className="mt-1 font-display text-2xl font-bold">{flagged.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Live mode</p>
            <p className="mt-1 font-display text-2xl font-bold text-destructive">OFF</p>
            <p className="text-xs text-muted-foreground">sandbox only until approved</p>
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Recent attempts (all tenants)</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Attempt</TableHead>
                <TableHead>Provider</TableHead>
                <TableHead>State</TableHead>
                <TableHead>Ref</TableHead>
                <TableHead>Time</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {demo.paymentAttempts.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-mono text-xs">{p.id}</TableCell>
                  <TableCell>
                    <Badge variant="muted">{p.provider}</Badge>
                  </TableCell>
                  <TableCell>
                    <PaymentStatusBadge status={p.state} />
                  </TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {p.externalRef ?? "—"}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatDateTime(p.createdAt)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatINR(p.amountPaise, { exact: true })}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}
