import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { OrdersTable } from "@/components/merchant/orders-table";
import { demo } from "@/server/demo";

export const metadata: Metadata = { title: "Orders" };

export default function OrdersPage() {
  return (
    <>
      <PageHeader
        title="Orders"
        description="All order rounds — each has its own lifecycle and idempotent placement"
      />
      <OrdersTable orders={demo.orders} />
    </>
  );
}
