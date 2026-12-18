import { OpsShell } from "@/components/ops/app-shell";

export default function KitchenLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <OpsShell area="kitchen">{children}</OpsShell>;
}
