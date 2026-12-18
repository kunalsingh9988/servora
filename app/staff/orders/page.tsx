import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { OrderCard } from "@/components/ops/order-card";
import { Button } from "@/components/ui/button";
import { Plus, ReceiptText } from "lucide-react";
import { ProfileGate } from "@/components/merchant/profile-gate";
import { EmptyState } from "@/components/merchant/empty-state";
import { demo } from "@/server/demo";

export const metadata: Metadata = { title: "Orders" };

export default function StaffOrdersPage() {
  const active = demo.orders.filter((o) =>
    ["PLACED", "ACCEPTED", "PREPARING", "READY", "SERVED"].includes(o.status),
  );
  return (
    <>
      <PageHeader
        title="Orders"
        description="Manual entry uses the same server quote + idempotency rules as guest orders"
      >
        <Button>
          <Plus className="h-4 w-4" /> New order
        </Button>
      </PageHeader>
      <ProfileGate
        empty={
          <EmptyState
            icon={ReceiptText}
            title="No orders yet"
            body="Guest and counter orders will appear here. Use New order for manual entry once service starts."
          />
        }
      >
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {active.map((o) => (
          <OrderCard key={o.id} order={o} href={`/merchant/orders/${o.id}`} />
        ))}
      </div>
      </ProfileGate>
    </>
  );
}
