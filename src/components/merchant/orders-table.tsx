"use client";

import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { formatINR } from "@/lib/money";
import { formatTime } from "@/lib/dates";
import type { Order, OrderStatus } from "@/lib/types";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/ops/status-badge";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const FILTERS: ("ALL" | OrderStatus)[] = [
  "ALL",
  "PLACED",
  "ACCEPTED",
  "PREPARING",
  "READY",
  "SERVED",
  "COMPLETED",
  "CANCELLED",
];

export function OrdersTable({ orders }: { orders: Order[] }) {
  const [status, setStatus] = useState<(typeof FILTERS)[number]>("ALL");
  const [q, setQ] = useState("");

  const filtered = orders.filter(
    (o) =>
      (status === "ALL" || o.status === status) &&
      (q === "" ||
        o.number.includes(q) ||
        o.pointLabel.toLowerCase().includes(q.toLowerCase())),
  );

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Input
          placeholder="Search order # or table…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="max-w-xs"
          type="search"
          aria-label="Search orders"
        />
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setStatus(f)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                status === f
                  ? "border-primary bg-primary text-primary-foreground"
                  : "bg-card text-muted-foreground hover:bg-accent",
              )}
            >
              {f === "ALL" ? "All" : f.charAt(0) + f.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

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
            {filtered.map((o) => (
              <TableRow key={o.id}>
                <TableCell>
                  <Link
                    href={`/merchant/orders/${o.id}`}
                    className="font-semibold text-primary hover:underline dark:text-brand-lavender"
                  >
                    {o.number}
                  </Link>
                </TableCell>
                <TableCell>{o.pointLabel}</TableCell>
                <TableCell className="max-w-[220px] truncate text-muted-foreground">
                  {o.items.map((i) => `${i.qty}× ${i.name}`).join(", ")}
                </TableCell>
                <TableCell>
                  <OrderStatusBadge status={o.status} />
                </TableCell>
                <TableCell>
                  <PaymentStatusBadge status={o.paymentStatus} />
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {formatTime(o.placedAt)}
                </TableCell>
                <TableCell className="text-right font-semibold tabular-nums">
                  {formatINR(o.totalPaise, { exact: true })}
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="py-10 text-center text-muted-foreground">
                  No orders match.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
