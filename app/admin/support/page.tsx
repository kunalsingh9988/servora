import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { demo } from "@/server/demo";
import { timeAgo } from "@/lib/dates";

export const metadata: Metadata = { title: "Support cases" };

const prioVariant = {
  LOW: "muted",
  NORMAL: "secondary",
  HIGH: "warning",
  URGENT: "destructive",
} as const;

const statusVariant = {
  OPEN: "default",
  IN_PROGRESS: "warning",
  RESOLVED: "success",
} as const;

export default function SupportPage() {
  return (
    <>
      <PageHeader
        title="Support cases"
        description="Issues, notes and assignment — never secrets or card data"
      />
      <div className="space-y-3">
        {demo.supportTickets.map((t) => (
          <Card key={t.id}>
            <CardContent className="flex items-center justify-between gap-4 p-4">
              <div className="min-w-0">
                <p className="text-sm font-semibold">{t.subject}</p>
                <p className="text-xs text-muted-foreground">
                  {t.tenantName} · {timeAgo(t.createdAt)}
                  {t.assignee ? ` · ${t.assignee}` : ""}
                </p>
              </div>
              <div className="flex shrink-0 gap-1.5">
                <Badge variant={prioVariant[t.priority]}>{t.priority}</Badge>
                <Badge variant={statusVariant[t.status]}>{t.status.replace("_", " ")}</Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
}
