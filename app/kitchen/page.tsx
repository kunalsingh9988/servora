import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { KitchenBoard } from "@/components/kitchen/kitchen-board";
import { kitchenTickets } from "@/server/demo";

export const metadata: Metadata = { title: "Kitchen" };

export default function KitchenPage() {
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
