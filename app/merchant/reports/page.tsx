import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  OrdersByHourChart,
  PaymentSplitChart,
  RevenueChart,
} from "@/components/merchant/charts";
import { CsvExportButton } from "@/components/merchant/csv-export";
import { ProfileField } from "@/components/merchant/profile-field";
import { demo } from "@/server/demo";
import { formatINR } from "@/lib/money";

export const metadata: Metadata = { title: "Reports" };

export default function ReportsPage() {
  const a = demo.analytics;
  return (
    <>
      <PageHeader
        title="Reports"
        description={
          <>
            Scoped to{" "}
            <ProfileField field="businessName" fallback="Brew & Bloom" />
            {" — "}
            <ProfileField field="outletName" fallback="Supela" /> · Asia/Kolkata
            business day · pending/refunded orders excluded from sales
          </>
        }
      >
        <CsvExportButton orders={demo.orders} />
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">
              Revenue — ordered vs captured (7 days)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <RevenueChart data={a.revenueSeries7d} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Orders by hour</CardTitle>
          </CardHeader>
          <CardContent>
            <OrdersByHourChart data={a.ordersByHour} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Payment methods</CardTitle>
          </CardHeader>
          <CardContent>
            <PaymentSplitChart data={a.paymentMethodSplit} />
          </CardContent>
        </Card>
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Top items this week</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {a.topItems.map((i, idx) => (
                <li key={i.name} className="flex items-center gap-3 text-sm">
                  <span className="w-5 text-center font-display font-bold text-muted-foreground">
                    {idx + 1}
                  </span>
                  <span className="flex-1">{i.name}</span>
                  <span className="text-muted-foreground">{i.qty} sold</span>
                  <span className="w-24 text-right font-semibold tabular-nums">
                    {formatINR(i.revenuePaise)}
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
      <p className="mt-4 text-xs text-muted-foreground">
        Definitions: gross ordered = all submitted orders; captured = verified
        payments settled. CSV export quotes all fields and escapes spreadsheet
        formulas.
      </p>
    </>
  );
}
