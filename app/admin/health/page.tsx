import type { Metadata } from "next";
import { CheckCircle2, CircleAlert } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Health" };

const checks = [
  { name: "Outbox queue", detail: "2 pending · oldest 4s · bounded retries", ok: true },
  { name: "Payment reconciliation", detail: "0 mismatches · last run 60s ago", ok: true },
  { name: "Webhook processing", detail: "verified signatures only · 0 failed today", ok: true },
  { name: "Realtime channel", detail: "connected · polling fallback armed", ok: true },
  { name: "Database", detail: "migrations applied · RLS enabled on tenant tables", ok: true },
  { name: "Live payments flag", detail: "OFF — sandbox/mock adapter active", ok: false },
];

export default function HealthPage() {
  return (
    <>
      <PageHeader
        title="System health"
        description="Queue age, payment anomalies and job status — demo snapshot"
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {checks.map((c) => (
          <Card key={c.name}>
            <CardContent className="flex items-start gap-3 p-4">
              {c.ok ? (
                <CheckCircle2 className="mt-0.5 h-5 w-5 text-success" />
              ) : (
                <CircleAlert className="mt-0.5 h-5 w-5 text-warning" />
              )}
              <div>
                <p className="text-sm font-semibold">{c.name}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{c.detail}</p>
                <Badge
                  variant={c.ok ? "success" : "warning"}
                  className={cn("mt-2")}
                >
                  {c.ok ? "healthy" : "flagged"}
                </Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
}
