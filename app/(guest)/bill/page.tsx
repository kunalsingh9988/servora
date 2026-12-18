import type { Metadata } from "next";
import { sessionBill, sessionOrders } from "@/server/demo";
import { BillView } from "@/components/guest/bill-view";
import { DEMO_SESSION_ID } from "@/lib/constants";

export const metadata: Metadata = { title: "Bill" };

export default function BillPage() {
  const bill = sessionBill(DEMO_SESSION_ID)!;
  const orders = sessionOrders(DEMO_SESSION_ID);
  return <BillView bill={bill} orders={orders} />;
}
