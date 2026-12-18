import { OpsShell } from "@/components/ops/app-shell";

export default function StaffLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <OpsShell area="staff">{children}</OpsShell>;
}
