"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Check, ChefHat, CircleDashed } from "lucide-react";
import { useLang, type DictKey } from "@/lib/i18n";
import { formatINR } from "@/lib/money";
import { formatTime } from "@/lib/dates";
import { cn } from "@/lib/utils";
import type { Order, OrderStatus } from "@/lib/types";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/ops/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

const STEPS: OrderStatus[] = ["PLACED", "ACCEPTED", "PREPARING", "READY", "SERVED"];

function Timeline({ status }: { status: OrderStatus }) {
  const { t } = useLang();
  const idx = STEPS.indexOf(status);
  const terminal = status === "COMPLETED" || status === "CANCELLED" || status === "REJECTED";

  if (status === "CANCELLED" || status === "REJECTED")
    return (
      <p className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
        {t(`orders.status.${status}` as DictKey)} — please ask staff if you paid online.
      </p>
    );

  return (
    <ol className="mt-4 space-y-0">
      {STEPS.map((s, i) => {
        const done = terminal || i <= idx;
        const current = !terminal && i === idx;
        return (
          <li key={s} className="relative flex gap-3 pb-6 last:pb-0">
            {i < STEPS.length - 1 && (
              <span
                aria-hidden
                className={cn(
                  "absolute left-[11px] top-6 h-full w-0.5",
                  i < idx || terminal ? "bg-success" : "bg-border",
                )}
              />
            )}
            <span
              aria-hidden
              className={cn(
                "z-10 flex h-6 w-6 items-center justify-center rounded-full border-2",
                done
                  ? "border-success bg-success text-success-foreground"
                  : "border-border bg-card text-muted-foreground",
              )}
            >
              {done ? (
                <Check className="h-3.5 w-3.5" />
              ) : (
                <CircleDashed className="h-3.5 w-3.5" />
              )}
            </span>
            <div>
              <p
                className={cn(
                  "text-sm font-medium",
                  current && "font-bold text-foreground",
                  !done && "text-muted-foreground",
                )}
              >
                {t(`orders.status.${s}` as DictKey)}
              </p>
              {current && (
                <p className="text-xs text-muted-foreground" role="status" aria-live="polite">
                  Live status
                </p>
              )}
            </div>
          </li>
        );
      })}
      {(status === "COMPLETED" || status === "SERVED") && (
        <li className="flex gap-3">
          <span className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-success bg-success text-success-foreground">
            <Check className="h-3.5 w-3.5" />
          </span>
          <p className="text-sm font-medium">{t("orders.status.COMPLETED")}</p>
        </li>
      )}
    </ol>
  );
}

export function OrderTracker({
  order,
  sessionOrders,
}: {
  order: Order;
  sessionOrders: Order[];
}) {
  const { t } = useLang();
  // Simulated live status propagation for the demo (stands in for realtime)
  const [status, setStatus] = useState<OrderStatus>(order.status);
  useEffect(() => {
    if (status !== "PLACED") return;
    const timer = setTimeout(() => setStatus("ACCEPTED"), 12000);
    return () => clearTimeout(timer);
  }, [status]);

  return (
    <div className="p-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-xl font-bold">
            {t("orders.title")}
          </h1>
          <p className="text-sm text-muted-foreground">
            {order.pointLabel} · {formatTime(order.placedAt)}
          </p>
        </div>
        <ChefHat className="h-6 w-6 text-muted-foreground/50" />
      </div>

      <Card className="mt-4">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <span className="font-display text-lg font-bold">{order.number}</span>
            <div className="flex gap-1.5">
              <OrderStatusBadge status={status} />
              <PaymentStatusBadge status={order.paymentStatus} />
            </div>
          </div>
          <ul className="mt-3 space-y-1.5 text-sm">
            {order.items.map((i, idx) => (
              <li key={idx} className="flex justify-between gap-3">
                <span className="text-muted-foreground">
                  {i.qty}× {i.name}
                  {i.variantLabel ? ` (${i.variantLabel})` : ""}
                  {i.options.length > 0 && (
                    <span className="block pl-4 text-xs">+ {i.options.join(", ")}</span>
                  )}
                  {i.notes && <span className="block pl-4 text-xs italic">“{i.notes}”</span>}
                </span>
                <span className="tabular-nums">{formatINR(i.lineTotalPaise)}</span>
              </li>
            ))}
          </ul>
          <Separator className="my-3" />
          <div className="flex justify-between text-sm font-semibold">
            <span>{t("cart.total")}</span>
            <span className="tabular-nums">{formatINR(order.totalPaise, { exact: true })}</span>
          </div>
          <Timeline status={status} />
        </CardContent>
      </Card>

      {sessionOrders.filter((x) => x.id !== order.id).length > 0 && (
        <>
          <h2 className="mt-6 font-display text-sm font-bold">
            Earlier this visit
          </h2>
          <ul className="mt-2 space-y-2">
            {sessionOrders
              .filter((x) => x.id !== order.id)
              .map((x) => (
                <li key={x.id}>
                  <Link href={`/orders/${x.publicToken}`}>
                    <Card className="transition-shadow hover:shadow-md">
                      <CardContent className="flex items-center justify-between p-3.5">
                        <div>
                          <p className="text-sm font-semibold">{x.number}</p>
                          <p className="text-xs text-muted-foreground">
                            {x.items.reduce((n, i) => n + i.qty, 0)} items ·{" "}
                            {formatINR(x.totalPaise, { exact: true })}
                          </p>
                        </div>
                        <OrderStatusBadge status={x.status} />
                      </CardContent>
                    </Card>
                  </Link>
                </li>
              ))}
          </ul>
        </>
      )}

      <div className="mt-6 flex gap-2">
        <Button variant="outline" className="flex-1" asChild>
          <Link href="/menu">{t("orders.another")}</Link>
        </Button>
        <Button variant="secondary" className="flex-1" asChild>
          <Link href={`/receipt/${order.publicToken}`}>Receipt</Link>
        </Button>
      </div>
    </div>
  );
}
