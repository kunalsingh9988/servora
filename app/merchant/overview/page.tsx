import type { Metadata } from "next";
import Link from "next/link";
import {
  BellRing,
  CircleAlert,
  CreditCard,
  LayoutGrid,
  ReceiptText,
  TrendingUp,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { ProfileField } from "@/components/merchant/profile-field";
import { ProfileGate } from "@/components/merchant/profile-gate";
import { WorkspaceWelcome } from "@/components/merchant/workspace-welcome";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { OrderCard } from "@/components/ops/order-card";
import { RequestStatusBadge } from "@/components/ops/status-badge";
import { demo } from "@/server/demo";
import { formatINR } from "@/lib/money";
import { timeAgo } from "@/lib/dates";
import { RevenueChart } from "@/components/merchant/charts";
import { CountUp } from "@/components/ops/count-up";

export const metadata: Metadata = { title: "Overview" };

export default function OverviewPage() {
  const k = demo.analytics.todayKpis;
  const active = demo.orders.filter((o) =>
    ["PLACED", "ACCEPTED", "PREPARING", "READY"].includes(o.status),
  );
  const openRequests = demo.serviceRequests.filter(
    (r) => r.status === "OPEN" || r.status === "ACKNOWLEDGED",
  );

  const kpis = [
    { label: "Captured today", num: k.capturedPaise, format: "inr" as const, icon: CreditCard, sub: "verified payments only" },
    { label: "Orders today", num: k.ordersToday, format: "int" as const, icon: ReceiptText, sub: `${k.activeTables} tables active` },
    { label: "Pending / failed", num: k.pendingPaise, format: "inr" as const, icon: CircleAlert, sub: `${k.failedCount} failed attempts` },
    { label: "Avg. order value", num: k.avgOrderValuePaise, format: "inr" as const, icon: TrendingUp, sub: "accepted orders" },
  ];

  return (
    <>
      <PageHeader
        title={
          <>
            Today at{" "}
            <ProfileField field="businessName" fallback="Brew & Bloom" />
            {" — "}
            <ProfileField field="outletName" fallback="Supela" />
          </>
        }
        description="Business day in Asia/Kolkata · cancelled, refunded and pending amounts are never counted as sales"
      >
        <span className="flex items-center gap-2 rounded-full border border-white/70 bg-white/60 px-3.5 py-1.5 text-xs font-semibold text-primary shadow-sm backdrop-blur-xl">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-70" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-success" />
          </span>
          Live · realtime sync
        </span>
      </PageHeader>

      <ProfileGate empty={<WorkspaceWelcome />}>
      <div className="stagger-rise grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((s) => (
          <Card key={s.label}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-muted-foreground">
                  {s.label}
                </p>
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-indigo to-brand-lavender text-primary-foreground shadow-md shadow-primary/25">
                  <s.icon className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-2 font-display text-2xl font-bold tabular-nums">
                <CountUp value={s.num} format={s.format} />
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">{s.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="stagger-rise mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle className="text-base">This week</CardTitle>
            <Link
              href="/merchant/reports"
              className="text-sm text-primary hover:underline dark:text-brand-lavender"
            >
              Full reports →
            </Link>
          </CardHeader>
          <CardContent>
            <RevenueChart data={demo.analytics.revenueSeries7d} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle className="text-base">
              Guest requests
              <Badge variant="secondary" className="ml-2">
                {openRequests.length}
              </Badge>
            </CardTitle>
            <BellRing className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="space-y-2.5">
            {openRequests.length === 0 && (
              <p className="text-sm text-muted-foreground">No open requests.</p>
            )}
            {demo.serviceRequests.slice(0, 5).map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between rounded-lg border p-2.5"
              >
                <div>
                  <p className="text-sm font-medium capitalize">
                    {r.type.toLowerCase()} · {r.pointLabel}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {timeAgo(r.createdAt)}
                  </p>
                </div>
                <RequestStatusBadge status={r.status} />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="mt-6">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold">
            Live orders
            <Badge variant="secondary" className="ml-2">
              {active.length}
            </Badge>
          </h2>
          <Link
            href="/merchant/orders"
            className="text-sm text-primary hover:underline dark:text-brand-lavender"
          >
            All orders →
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {active.map((o) => (
            <OrderCard key={o.id} order={o} href={`/merchant/orders/${o.id}`} />
          ))}
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {[
          { href: "/merchant/qr", icon: LayoutGrid, t: "Print QR codes", d: "Generate and rotate table QR sheets" },
          { href: "/merchant/menu", icon: ReceiptText, t: "Edit menu", d: "Items, categories, availability" },
          { href: "/merchant/staff", icon: BellRing, t: "Invite staff", d: "Role-scoped team invitations" },
        ].map((a) => (
          <Link key={a.href} href={a.href}>
            <Card className="h-full transition-shadow hover:shadow-md">
              <CardContent className="flex items-center gap-3 p-4">
                <a.icon className="h-5 w-5 text-primary dark:text-brand-lavender" />
                <div>
                  <p className="text-sm font-semibold">{a.t}</p>
                  <p className="text-xs text-muted-foreground">{a.d}</p>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
      </ProfileGate>
    </>
  );
}
