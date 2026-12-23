import { notFound } from "next/navigation";
import { orderByToken, sessionOrders } from "@/server/demo";
import { orderByPublicToken } from "@/server/guest";
import { OrderTracker } from "@/components/guest/order-tracker";
import { LiveOrderTracker } from "@/components/guest/live-order-tracker";
import { DEMO_SESSION_ID } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function OrderPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  // real orders carry ord_* public tokens
  if (token.startsWith("ord_")) {
    const order = await orderByPublicToken(token);
    if (!order) notFound();
    return (
      <LiveOrderTracker
        token={token}
        initial={{
          number: order.number,
          status: order.status,
          paymentStatus: order.paymentStatus,
          items: order.items,
          subtotalPaise: order.subtotalPaise,
          taxPaise: order.taxPaise,
          totalPaise: order.totalPaise,
          placedAt: order.placedAt,
          pointLabel: order.pointLabel,
        }}
      />
    );
  }

  const order = orderByToken(token);
  if (!order) notFound();
  return (
    <OrderTracker order={order} sessionOrders={sessionOrders(DEMO_SESSION_ID)} />
  );
}
