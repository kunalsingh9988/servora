import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { KitchenBoard } from "@/components/kitchen/kitchen-board";
import { RealtimeKitchenBoard } from "@/components/kitchen/realtime-kitchen-board";
import { getTenantContext } from "@/server/tenant";
import { outletOrders } from "@/server/merchant";
import { kitchenTickets } from "@/server/demo";

export const metadata: Metadata = { title: "Kitchen" };
export const dynamic = "force-dynamic";

export default async function KitchenPage() {
  const ctx = await getTenantContext();

  if (ctx?.outlet) {
    const orders = await outletOrders(ctx.outlet.id);
    return (
      <>
        <PageHeader
          title="Live tickets"
          description="Accept → prepare → ready. Realtime — orders land the instant guests place them."
        />
        <RealtimeKitchenBoard outletId={ctx.outlet.id} initialOrders={orders} />
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Live tickets"
        description="Accept → prepare → ready. Status + text cues, reconnect-safe."
      />
      <KitchenBoard initialOrders={kitchenTickets()} />
    </>
  );
}
