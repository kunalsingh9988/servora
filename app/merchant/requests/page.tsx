import type { Metadata } from "next";
import { BellRing } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { RequestStatusBadge } from "@/components/ops/status-badge";
import { ProfileGate } from "@/components/merchant/profile-gate";
import { EmptyState } from "@/components/merchant/empty-state";
import { demo } from "@/server/demo";
import { timeAgo } from "@/lib/dates";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export const metadata: Metadata = { title: "Service requests" };

export default function RequestsPage() {
  const reqs = [...demo.serviceRequests].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  );
  return (
    <>
      <PageHeader
        title="Guest requests"
        description="Waiter calls, bill requests and assistance — deduplicated and cooldown-limited"
      />
      <ProfileGate
        empty={
          <EmptyState
            icon={BellRing}
            title="No requests yet"
            body="Waiter calls, water and bill requests from your guests will land here the moment they happen."
          />
        }
      >
      <div className="rounded-xl border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Type</TableHead>
              <TableHead>Point</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Assignee</TableHead>
              <TableHead>Raised</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {reqs.map((r) => (
              <TableRow key={r.id}>
                <TableCell className="font-medium capitalize">
                  {r.type.toLowerCase()}
                </TableCell>
                <TableCell>{r.pointLabel}</TableCell>
                <TableCell>
                  <RequestStatusBadge status={r.status} />
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {r.assignee ?? "Unassigned"}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {timeAgo(r.createdAt)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      </ProfileGate>
    </>
  );
}
