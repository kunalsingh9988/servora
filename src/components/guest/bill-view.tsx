"use client";

import Link from "next/link";
import { useState } from "react";
import { Receipt } from "lucide-react";
import { toast } from "sonner";
import { useLang } from "@/lib/i18n";
import { formatINR } from "@/lib/money";
import type { Bill, Order } from "@/lib/types";
import { BillStatusBadge, OrderStatusBadge, PaymentStatusBadge } from "@/components/ops/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export function BillView({
  bill,
  orders,
}: {
  bill: Bill;
  orders: Order[];
}) {
  const { t } = useLang();
  const [requested, setRequested] = useState(false);
  const billOrders = orders.filter((o) => bill.orderIds.includes(o.id));

  return (
    <div className="p-4">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-xl font-bold">{t("bill.title")}</h1>
        <BillStatusBadge status={bill.state} />
      </div>
      <p className="mt-1 text-sm text-muted-foreground">
        {bill.pointLabel} · consolidated for this visit
      </p>

      <Card className="mt-4">
        <CardContent className="p-4">
          <ul className="space-y-3">
            {billOrders.map((o) => (
              <li key={o.id}>
                <div className="flex items-center justify-between">
                  <Link
                    href={`/orders/${o.publicToken}`}
                    className="text-sm font-semibold hover:underline"
                  >
                    {o.number}
                  </Link>
                  <div className="flex items-center gap-1.5">
                    <OrderStatusBadge status={o.status} />
                    <PaymentStatusBadge status={o.paymentStatus} />
                  </div>
                </div>
                <ul className="mt-1 space-y-0.5 pl-2 text-xs text-muted-foreground">
                  {o.items.map((i, idx) => (
                    <li key={idx} className="flex justify-between">
                      <span>
                        {i.qty}× {i.name}
                      </span>
                      <span className="tabular-nums">
                        {formatINR(i.lineTotalPaise)}
                      </span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
          <Separator className="my-4" />
          <div className="space-y-1.5 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">{t("cart.subtotal")}</span>
              <span className="tabular-nums">{formatINR(bill.subtotalPaise)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">{t("cart.tax")}</span>
              <span className="tabular-nums">{formatINR(bill.taxPaise, { exact: true })}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">{t("bill.paid")}</span>
              <span className="tabular-nums text-success">
                −{formatINR(bill.paidPaise, { exact: true })}
              </span>
            </div>
            <Separator className="my-2" />
            <div className="flex justify-between font-display text-lg font-bold">
              <span>{t("bill.balance")}</span>
              <span className="tabular-nums">
                {formatINR(bill.totalPaise - bill.paidPaise, { exact: true })}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Button
        className="safe-bottom mt-5 h-12 w-full"
        disabled={requested}
        onClick={() => {
          setRequested(true);
          toast.success(t("bill.requested"));
        }}
      >
        <Receipt className="h-4 w-4" />
        {requested ? t("bill.requested") : t("bill.request")}
      </Button>
    </div>
  );
}
