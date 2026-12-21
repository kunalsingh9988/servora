"use client";

import { useMounted } from "@/lib/use-mounted";
import Link from "next/link";
import { ReceiptText } from "lucide-react";
import { useLiveOrders, wsOrderToOrder } from "@/components/merchant/workspace-store";
import { OrderTracker } from "./order-tracker";
import { Button } from "@/components/ui/button";

/**
 * Live tracking for real workspace orders (wso_*) — status updates as the
 * kitchen advances the ticket, since both sides share the same store.
 */
export function WorkspaceOrderTracker({ token }: { token: string }) {
  const order = useLiveOrders((s) => s.orders.find((o) => o.token === token));
  const orders = useLiveOrders((s) => s.orders);
  const mounted = useMounted();

  if (!mounted)
    return (
      <div className="p-4">
        <div className="h-6 w-40 animate-pulse rounded bg-muted" />
        <div className="mt-4 h-52 animate-pulse rounded-2xl bg-muted" />
      </div>
    );

  if (!order)
    return (
      <div className="flex flex-col items-center px-4 py-24 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
          <ReceiptText className="h-5 w-5 text-muted-foreground" />
        </span>
        <p className="mt-4 font-display text-lg font-bold">Order not found</p>
        <p className="mt-1 max-w-xs text-sm text-muted-foreground">
          This link doesn&apos;t match an order on this device.
        </p>
        <Button className="mt-6" asChild>
          <Link href="/menu">Back to menu</Link>
        </Button>
      </div>
    );

  const adapted = wsOrderToOrder(order);
  const sessionOrders = orders
    .filter((o) => o.tableToken === order.tableToken)
    .map(wsOrderToOrder);

  return <OrderTracker order={adapted} sessionOrders={sessionOrders} />;
}
