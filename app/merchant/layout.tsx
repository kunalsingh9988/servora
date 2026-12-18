import { OpsShell } from "@/components/ops/app-shell";

export default function MerchantLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <OpsShell area="merchant">{children}</OpsShell>;
}
