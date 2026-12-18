import { OpsShell } from "@/components/ops/app-shell";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <OpsShell area="admin">{children}</OpsShell>;
}
