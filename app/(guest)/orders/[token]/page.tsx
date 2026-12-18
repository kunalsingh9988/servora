import { notFound } from "next/navigation";
import { orderByToken, sessionOrders } from "@/server/demo";
import { OrderTracker } from "@/components/guest/order-tracker";
import { DEMO_SESSION_ID } from "@/lib/constants";

export default async function OrderPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const order = orderByToken(token);
  if (!order) notFound();
  return (
    <OrderTracker order={order} sessionOrders={sessionOrders(DEMO_SESSION_ID)} />
  );
}
