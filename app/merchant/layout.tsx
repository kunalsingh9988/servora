import { OpsShell } from "@/components/ops/app-shell";
import { ensureProvisioned } from "@/server/provision";

export const dynamic = "force-dynamic";

export default async function MerchantLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // First contact after sign-in: the tenant exists by the time any merchant
  // surface renders, so pages never race provisioning.
  await ensureProvisioned();
  return <OpsShell area="merchant">{children}</OpsShell>;
}
