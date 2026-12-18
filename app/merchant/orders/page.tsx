import type { Metadata } from "next";
import { ReceiptText } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { OrdersTable } from "@/components/merchant/orders-table";
import { ProfileGate } from "@/components/merchant/profile-gate";
import { EmptyState } from "@/components/merchant/empty-state";
import { demo } from "@/server/demo";

export const metadata: Metadata = { title: "Orders" };

export default function OrdersPage() {
  return (
    <>
      <PageHeader
        title="Orders"
        description="All order rounds — each has its own lifecycle and idempotent placement"
      />
      <ProfileGate
        empty={
          <EmptyState
            icon={ReceiptText}
            title="No orders yet"
            body="Orders placed by your guests will appear here in real time. Walk the guest flow yourself to place the first one."
            cta={{ href: "/menu", label: "Place a test order" }}
          />
        }
      >
        <OrdersTable orders={demo.orders} />
      </ProfileGate>
    </>
  );
}
