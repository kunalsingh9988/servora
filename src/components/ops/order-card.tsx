import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { OrderStatusBadge, PaymentStatusBadge } from "./status-badge";
import { formatINR } from "@/lib/money";
import { timeAgo } from "@/lib/dates";
import type { Order } from "@/lib/types";

export function OrderCard({ order, href }: { order: Order; href?: string }) {
  const inner = (
    <Card className="transition-shadow hover:shadow-md">
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-base font-bold">
                {order.number}
              </span>
              <span className="text-sm text-muted-foreground">
                {order.pointLabel}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {timeAgo(order.placedAt)} · {order.items.reduce((n, i) => n + i.qty, 0)} items
            </p>
          </div>
          <div className="text-right">
            <p className="font-semibold tabular-nums">{formatINR(order.totalPaise)}</p>
            <div className="mt-1 flex justify-end gap-1.5">
              <OrderStatusBadge status={order.status} />
              <PaymentStatusBadge status={order.paymentStatus} />
            </div>
          </div>
        </div>
        <ul className="mt-3 space-y-0.5 text-sm text-muted-foreground">
          {order.items.slice(0, 3).map((i, idx) => (
            <li key={idx} className="truncate">
              {i.qty}× {i.name}
              {i.variantLabel ? ` (${i.variantLabel})` : ""}
            </li>
          ))}
          {order.items.length > 3 && (
            <li className="text-xs">+{order.items.length - 3} more</li>
          )}
        </ul>
      </CardContent>
    </Card>
  );
  return href ? <Link href={href}>{inner}</Link> : inner;
}
