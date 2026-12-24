import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { OrdersTable } from "@/components/merchant/orders-table";
import { RealtimeOrdersTable } from "@/components/merchant/realtime-orders-table";
import { getTenantContext, getServerUser } from "@/server/tenant";
import { ProvisioningState } from "@/components/merchant/provisioning-state";
import { outletOrders } from "@/server/merchant";
import { demo } from "@/server/demo";

export const metadata: Metadata = { title: "Orders" };
export const dynamic = "force-dynamic";

export default async function OrdersPage() {
  const [ctx, user] = await Promise.all([getTenantContext(), getServerUser()]);

  if (ctx?.outlet) {
    const orders = await outletOrders(ctx.outlet.id);
    return (
      <>
        <PageHeader
          title="Orders"
          description="Live — new orders and status changes stream in realtime"
        />
        <RealtimeOrdersTable outletId={ctx.outlet.id} initialOrders={orders} />
      </>
    );
  }

  if (user) return <ProvisioningState />;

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
