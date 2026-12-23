"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { mapOrder } from "@/lib/order-mapper";
import type { Order } from "@/lib/types";
import { OrdersTable } from "@/components/merchant/orders-table";
import { EmptyState } from "@/components/merchant/empty-state";
import { ReceiptText } from "lucide-react";

/** Orders list that stays live — inserts and status changes stream in. */
export function RealtimeOrdersTable({
  outletId,
  initialOrders,
}: {
  outletId: string;
  initialOrders: Order[];
}) {
  const [orders, setOrders] = useState(initialOrders);

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel(`orders-${outletId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "orders", filter: `outlet_id=eq.${outletId}` },
        (payload) => {
          if (payload.eventType === "INSERT") {
            const o = mapOrder(payload.new as Parameters<typeof mapOrder>[0]);
            setOrders((os) => [o, ...os.filter((x) => x.id !== o.id)]);
          } else if (payload.eventType === "UPDATE") {
            const o = mapOrder(payload.new as Parameters<typeof mapOrder>[0]);
            setOrders((os) => os.map((x) => (x.id === o.id ? o : x)));
          } else if (payload.eventType === "DELETE") {
            setOrders((os) => os.filter((x) => x.id !== (payload.old as { id: string }).id));
          }
        },
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [outletId]);

  if (orders.length === 0)
    return (
      <EmptyState
        icon={ReceiptText}
        title="No orders yet"
        body="Orders placed by your guests appear here in real time. Scan a table QR code and place the first one yourself."
        cta={{ href: "/merchant/qr", label: "Open QR sheet" }}
      />
    );
  return <OrdersTable orders={orders} />;
}
