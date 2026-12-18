import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { RequestsBoard } from "@/components/staff/requests-board";
import { demo } from "@/server/demo";

export const metadata: Metadata = { title: "Requests" };

export default function StaffRequestsPage() {
  return (
    <>
      <PageHeader
        title="Guest requests"
        description="Acknowledge, work, complete — guests see status live"
      />
      <RequestsBoard requests={demo.serviceRequests} />
    </>
  );
}
