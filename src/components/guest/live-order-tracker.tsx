"use client";

import { useEffect, useState } from "react";
import type { Order, OrderStatus } from "@/lib/types";
import { OrderTracker } from "./order-tracker";

interface OrderPayload {
  number: string;
  status: OrderStatus;
  paymentStatus: Order["paymentStatus"];
  items: Order["items"];
  subtotalPaise: number;
  taxPaise: number;
  totalPaise: number;
  placedAt: string;
  pointLabel: string;
}

function toOrder(p: OrderPayload, token: string): Order {
  return {
    id: token,
    tenantId: "",
    outletId: "",
    sessionId: "",
    pointLabel: p.pointLabel,
    number: p.number,
    publicToken: token,
    status: p.status,
    paymentStatus: p.paymentStatus,
    paymentMethod: "PAY_AT_COUNTER",
    items: p.items,
    subtotalPaise: p.subtotalPaise,
    taxPaise: p.taxPaise,
    totalPaise: p.totalPaise,
    placedAt: p.placedAt,
    version: 1,
  };
}

/**
 * Live tracking for real orders — polls the token-capability endpoint every
 * 4 seconds, so the timeline moves as the kitchen advances the ticket.
 */
export function LiveOrderTracker({ token, initial }: { token: string; initial: OrderPayload }) {
  const [payload, setPayload] = useState(initial);

  useEffect(() => {
    let stop = false;
    const tick = async () => {
      try {
        const res = await fetch(`/api/orders/${token}`, { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        if (!stop && data.ok) setPayload((p) => (p.status === data.order.status ? p : data.order));
      } catch {
        // offline — keep last known status
      }
    };
    const id = setInterval(tick, 4000);
    return () => {
      stop = true;
      clearInterval(id);
    };
  }, [token]);

  const order = toOrder(payload, token);
  return <OrderTracker order={order} sessionOrders={[order]} />;
}
