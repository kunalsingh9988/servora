import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/ops/status-badge";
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

export const metadata: Metadata = { title: "Ticket history" };

export default function KitchenHistoryPage() {
  const done = demo.orders.filter((o) =>
    ["SERVED", "COMPLETED", "REJECTED", "CANCELLED"].includes(o.status),
  );
  return (
    <>
      <PageHeader title="Ticket history" description="Completed and closed tickets" />
      <div className="rounded-xl border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order</TableHead>
              <TableHead>Point</TableHead>
              <TableHead>Items</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Payment</TableHead>
              <TableHead>Placed</TableHead>
              <TableHead className="text-right">Total</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {done.map((o) => (
              <TableRow key={o.id}>
                <TableCell className="font-medium">{o.number}</TableCell>
                <TableCell>{o.pointLabel}</TableCell>
                <TableCell className="max-w-[240px] truncate text-muted-foreground">
                  {o.items.map((i) => `${i.qty}× ${i.name}`).join(", ")}
                </TableCell>
                <TableCell>
                  <OrderStatusBadge status={o.status} />
                </TableCell>
                <TableCell>
                  <PaymentStatusBadge status={o.paymentStatus} />
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {formatDateTime(o.placedAt)}
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {formatINR(o.totalPaise, { exact: true })}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
