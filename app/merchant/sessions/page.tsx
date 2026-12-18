import type { Metadata } from "next";
import { Timer } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { SessionStatusBadge } from "@/components/ops/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ProfileGate } from "@/components/merchant/profile-gate";
import { EmptyState } from "@/components/merchant/empty-state";
import { demo } from "@/server/demo";
import { formatDateTime, timeAgo } from "@/lib/dates";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export const metadata: Metadata = { title: "Sessions" };

export default function SessionsPage() {
  return (
    <>
      <PageHeader
        title="Service sessions"
        description="Ordering requires an open session — QR alone is never enough. Closing is blocked while orders or balances are unresolved."
      />
      <ProfileGate
        empty={
          <EmptyState
            icon={Timer}
            title="No sessions yet"
            body="A session opens when the first guest scans a table QR. Until then your floor is quiet."
          />
        }
      >
      <div className="rounded-xl border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Point</TableHead>
              <TableHead>State</TableHead>
              <TableHead>Guests</TableHead>
              <TableHead>PIN</TableHead>
              <TableHead>Opened</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {demo.sessions.map((s) => (
              <TableRow key={s.id}>
                <TableCell className="font-medium">{s.pointLabel}</TableCell>
                <TableCell>
                  <SessionStatusBadge status={s.state} />
                </TableCell>
                <TableCell>{s.guests}</TableCell>
                <TableCell>
                  {s.requiresPin ? (
                    <Badge variant="secondary">Required</Badge>
                  ) : (
                    <span className="text-xs text-muted-foreground">—</span>
                  )}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {formatDateTime(s.openedAt)} ({timeAgo(s.openedAt)})
                </TableCell>
                <TableCell className="text-right">
                  {s.state === "OPEN" && (
                    <Button variant="outline" size="sm">
                      Request close
                    </Button>
                  )}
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
