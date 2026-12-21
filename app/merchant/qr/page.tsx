import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { QrGrid } from "@/components/merchant/qr-grid";
import { WorkspaceQrGrid } from "@/components/merchant/workspace-qr";
import { demo } from "@/server/demo";
import { DEMO_QR_TOKEN } from "@/lib/constants";

export const metadata: Metadata = { title: "QR codes" };

export default function QrPage() {
  const points = demo.servicePoints.filter((p) => p.outletId === demo.outlet.id);
  return (
    <>
      <PageHeader
        title="QR codes"
        description="Opaque, revocable tokens — reprinting a code never changes the menu or the table"
      />
      <WorkspaceQrGrid
        fallback={<QrGrid points={points} outletName={demo.outlet.name} demoToken={DEMO_QR_TOKEN} />}
      />
    </>
  );
}
