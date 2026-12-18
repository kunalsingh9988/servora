import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { demo } from "@/server/demo";
import { formatDateTime } from "@/lib/dates";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export const metadata: Metadata = { title: "Audit log" };

export default function AuditPage() {
  const logs = [...demo.auditLogs].sort((a, b) => b.at.localeCompare(a.at));
  return (
    <>
      <PageHeader
        title="Audit log"
        description="Append-only — role changes, refunds, entitlements and admin actions. Metadata is redacted."
      />
      <div className="rounded-xl border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Time</TableHead>
              <TableHead>Tenant</TableHead>
              <TableHead>Actor</TableHead>
              <TableHead>Action</TableHead>
              <TableHead>Target</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {logs.map((a) => (
              <TableRow key={a.id}>
                <TableCell className="whitespace-nowrap text-muted-foreground">
                  {formatDateTime(a.at)}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {a.tenantName ?? "platform"}
                </TableCell>
                <TableCell>{a.actor}</TableCell>
                <TableCell>
                  <code className="rounded bg-muted px-1.5 py-0.5 text-xs">
                    {a.action}
                  </code>
                </TableCell>
                <TableCell className="text-muted-foreground">{a.target}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
