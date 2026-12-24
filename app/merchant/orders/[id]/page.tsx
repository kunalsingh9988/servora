import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { demo } from "@/server/demo";
import { formatINR } from "@/lib/money";
import { formatDateTime } from "@/lib/dates";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/ops/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { OrderActions } from "@/components/merchant/order-actions";
import { RealOrderActions } from "@/components/merchant/real-order-actions";
import { ProfileGate } from "@/components/merchant/profile-gate";
import { EmptyState } from "@/components/merchant/empty-state";
import { ProvisioningState } from "@/components/merchant/provisioning-state";
import { getTenantContext, getServerUser } from "@/server/tenant";
import { createServerSupabase } from "@/lib/supabase/server";
import { mapOrder } from "@/lib/order-mapper";
import type { Order } from "@/lib/types";

export const dynamic = "force-dynamic";

function DetailBody({
  order,
  actions,
  paymentRef,
}: {
  order: Order;
  actions: React.ReactNode;
  paymentRef?: string;
}) {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold">{order.number}</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {order.pointLabel} · {formatDateTime(order.placedAt)} · v{order.version}
          </p>
        </div>
        <div className="flex gap-2">
          <OrderStatusBadge status={order.status} />
          <PaymentStatusBadge status={order.paymentStatus} />
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Items (immutable snapshot)</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {order.items.map((i, idx) => (
                <li key={idx} className="flex justify-between gap-4 text-sm">
                  <div>
                    <p className="font-medium">
                      {i.qty}× {i.name}
                    </p>
                    {(i.variantLabel || i.options.length > 0) && (
                      <p className="text-xs text-muted-foreground">
                        {[i.variantLabel, ...i.options].filter(Boolean).join(" · ")}
                      </p>
                    )}
                    {i.notes && (
                      <p className="text-xs italic text-muted-foreground">“{i.notes}”</p>
                    )}
                    <p className="text-xs text-muted-foreground">
                      {formatINR(i.unitPricePaise)} each
                    </p>
                  </div>
                  <span className="tabular-nums">{formatINR(i.lineTotalPaise)}</span>
                </li>
              ))}
            </ul>
            <Separator className="my-4" />
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatINR(order.subtotalPaise)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>GST</span>
                <span className="tabular-nums">{formatINR(order.taxPaise, { exact: true })}</span>
              </div>
              <div className="flex justify-between font-display text-lg font-bold">
                <span>Total</span>
                <span className="tabular-nums">{formatINR(order.totalPaise, { exact: true })}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Actions</CardTitle>
            </CardHeader>
            <CardContent>{actions}</CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Payment</CardTitle>
            </CardHeader>
            <CardContent className="text-sm">
              <dl className="space-y-2">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Method</dt>
                  <dd>{order.paymentMethod.replaceAll("_", " ")}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">State</dt>
                  <dd>
                    <PaymentStatusBadge status={order.paymentStatus} />
                  </dd>
                </div>
                {paymentRef && (
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Provider ref</dt>
                    <dd className="font-mono text-xs">{paymentRef}</dd>
                  </div>
                )}
              </dl>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  // real orders are uuid-keyed rows, scoped to the tenant by RLS
  if (/^[0-9a-f-]{36}$/i.test(id)) {
    const [ctx, user] = await Promise.all([getTenantContext(), getServerUser()]);
    if (!ctx) return user ? <ProvisioningState /> : notFound();
    const supabase = await createServerSupabase();
    const { data } = await supabase.from("orders").select("*").eq("id", id).maybeSingle();
    if (!data) notFound();
    const order = mapOrder(data as Parameters<typeof mapOrder>[0]);
    return (
      <>
        <Link
          href="/merchant/orders"
          className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Orders
        </Link>
        <DetailBody order={order} actions={<RealOrderActions order={order} />} />
      </>
    );
  }

  // fixture order — demo café for signed-out visitors only
  const order = demo.orders.find((o) => o.id === id);
  if (!order) notFound();
  const payment = demo.paymentAttempts.find((p) => p.orderId === order.id);

  return (
    <>
      <Link
        href="/merchant/orders"
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Orders
      </Link>

      <ProfileGate
        empty={
          <EmptyState
            icon={ArrowLeft}
            title="No orders yet"
            body="Your workspace has no orders — this sample order belongs to the demo café, not your restaurant."
            cta={{ href: "/merchant/orders", label: "Back to orders" }}
          />
        }
      >
        <DetailBody
          order={order}
          actions={<OrderActions order={order} />}
          paymentRef={payment?.externalRef}
        />
      </ProfileGate>
    </>
  );
}
