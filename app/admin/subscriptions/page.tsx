import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { demo } from "@/server/demo";
import { formatDate } from "@/lib/dates";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export const metadata: Metadata = { title: "Subscriptions" };

const stateVariant = {
  TRIAL: "secondary",
  ACTIVE: "success",
  PAST_DUE: "destructive",
  CANCELLED: "muted",
} as const;

export default function SubscriptionsPage() {
  return (
    <>
      <PageHeader
        title="Subscriptions & entitlements"
        description="Manual pilot grants with expiry and reason — no auto-debit. Expired pilots keep read access to their own history."
      />
      <div className="rounded-xl border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Tenant</TableHead>
              <TableHead>Plan</TableHead>
              <TableHead>State</TableHead>
              <TableHead>Trial ends</TableHead>
              <TableHead>Override</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {demo.subscriptions.map((s) => (
              <TableRow key={s.tenantId}>
                <TableCell className="font-medium">{s.tenantName}</TableCell>
                <TableCell>
                  <Badge variant="secondary">{s.planSlug}</Badge>
                </TableCell>
                <TableCell>
                  <Badge variant={stateVariant[s.state]}>{s.state}</Badge>
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {s.trialEndsAt ? formatDate(s.trialEndsAt) : "—"}
                </TableCell>
                <TableCell className="max-w-[220px] text-xs text-muted-foreground">
                  {s.override ? s.override.reason : "—"}
                </TableCell>
                <TableCell className="text-right">
                  <Button variant="outline" size="sm">
                    Extend
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
