import type { Metadata } from "next";
import { BellRing } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { RequestsBoard } from "@/components/staff/requests-board";
import { ProfileGate } from "@/components/merchant/profile-gate";
import { EmptyState } from "@/components/merchant/empty-state";
import { demo } from "@/server/demo";

export const metadata: Metadata = { title: "Requests" };

export default function StaffRequestsPage() {
  return (
    <>
      <PageHeader
        title="Guest requests"
        description="Acknowledge, work, complete — guests see status live"
      />
      <ProfileGate
        empty={
          <EmptyState
            icon={BellRing}
            title="No requests yet"
            body="Waiter calls and bill requests from your floor will land here."
          />
        }
      >
        <RequestsBoard requests={demo.serviceRequests} />
      </ProfileGate>
    </>
  );
}
