import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { QrGrid } from "@/components/merchant/qr-grid";
import { QrManager } from "@/components/merchant/qr-manager";
import { getTenantContext, getServerUser } from "@/server/tenant";
import { ProvisioningState } from "@/components/merchant/provisioning-state";
import { outletPoints } from "@/server/merchant";
import { demo } from "@/server/demo";
import { DEMO_QR_TOKEN } from "@/lib/constants";

export const metadata: Metadata = { title: "QR codes" };
export const dynamic = "force-dynamic";

export default async function QrPage() {
  const [ctx, user] = await Promise.all([getTenantContext(), getServerUser()]);

  if (ctx?.outlet) {
    const points = await outletPoints(ctx.outlet.id);
    return (
      <>
        <PageHeader
          title="QR codes"
          description="Opaque, revocable tokens — rotating a code kills the old one instantly"
        />
        <QrManager initialPoints={points} outletName={ctx.tenantName} />
      </>
    );
  }

  const points = demo.servicePoints.filter((p) => p.outletId === demo.outlet.id);
  if (user) return <ProvisioningState />;

  return (
    <>
      <PageHeader
        title="QR codes"
        description="Opaque, revocable tokens — reprinting a code never changes the menu or the table"
      />
      <QrGrid points={points} outletName={demo.outlet.name} demoToken={DEMO_QR_TOKEN} />
    </>
  );
}
