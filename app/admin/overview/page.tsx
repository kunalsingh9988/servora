import type { Metadata } from "next";
import Link from "next/link";
import { Activity, Building2, CreditCard, LifeBuoy } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TenantStatusBadge } from "@/components/ops/status-badge";
import { demo } from "@/server/demo";
import { formatINR } from "@/lib/money";
import { timeAgo } from "@/lib/dates";

export const metadata: Metadata = { title: "Platform overview" };

export default function AdminOverviewPage() {
  const stats = [
    { label: "Pilot tenants", value: String(demo.businesses.length), icon: Building2, sub: "cap: 10" },
    { label: "Captured today (platform-wide)", value: formatINR(demo.paymentAttempts.filter(p => p.state === "CAPTURED").reduce((s, p) => s + p.amountPaise, 0)), icon: CreditCard, sub: "merchant accounts" },
    { label: "Open support cases", value: String(demo.supportTickets.filter(t => t.status !== "RESOLVED").length), icon: LifeBuoy },
    { label: "Failed webhooks", value: "0", icon: Activity, sub: "queue healthy" },
  ];
  return (
    <>
      <PageHeader
        title="Platform overview"
        description="Global health — no routine access to guest PII or merchant finances"
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-muted-foreground">{s.label}</p>
                <s.icon className="h-4 w-4 text-muted-foreground/60" />
              </div>
              <p className="mt-2 font-display text-2xl font-bold tabular-nums">{s.value}</p>
              {s.sub && <p className="mt-0.5 text-xs text-muted-foreground">{s.sub}</p>}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle className="text-base">Businesses</CardTitle>
            <Link href="/admin/businesses" className="text-sm text-primary hover:underline dark:text-brand-lavender">
              Manage →
            </Link>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {demo.businesses.map((b) => (
              <div key={b.id} className="flex items-center justify-between rounded-lg border p-3">
                <div>
                  <p className="text-sm font-semibold">{b.tradingName}</p>
                  <p className="text-xs text-muted-foreground">{b.city} · {b.slug}</p>
                </div>
                <TenantStatusBadge status={b.status} />
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent audit events</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {demo.auditLogs.slice(0, 6).map((a) => (
              <div key={a.id} className="flex items-center justify-between gap-3 rounded-lg border p-2.5 text-sm">
                <div className="min-w-0">
                  <p className="truncate font-mono text-xs font-medium">{a.action}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {a.actor} → {a.target}
                  </p>
                </div>
                <span className="shrink-0 text-xs text-muted-foreground">{timeAgo(a.at)}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
