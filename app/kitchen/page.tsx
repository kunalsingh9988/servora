import type { Metadata } from "next";
import { ChefHat } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { KitchenBoard } from "@/components/kitchen/kitchen-board";
import { ProfileGate } from "@/components/merchant/profile-gate";
import { EmptyState } from "@/components/merchant/empty-state";
import { kitchenTickets } from "@/server/demo";

export const metadata: Metadata = { title: "Kitchen" };

export default function KitchenPage() {
  return (
    <>
      <PageHeader
        title="Live tickets"
        description="Accept → prepare → ready. Status + text cues, reconnect-safe."
      />
      <ProfileGate
        empty={
          <EmptyState
            icon={ChefHat}
            title="No tickets yet"
            body="Live tickets land on this board the moment a guest places an order — nothing has been ordered at your workspace yet."
          />
        }
      >
        <KitchenBoard initialOrders={kitchenTickets()} />
      </ProfileGate>
    </>
  );
}
