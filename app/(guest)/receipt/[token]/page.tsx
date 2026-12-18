import { notFound } from "next/navigation";
import { Printer } from "lucide-react";
import { orderByToken, demo } from "@/server/demo";
import { formatINR } from "@/lib/money";
import { formatDateTime } from "@/lib/dates";
import { Separator } from "@/components/ui/separator";
import { LogoMark } from "@/components/brand/logo";
import { PrintButton } from "@/components/guest/print-button";

export default async function ReceiptPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const order = orderByToken(token);
  if (!order) notFound();

  return (
    <div className="p-4">
      <div className="mx-auto max-w-sm rounded-2xl border bg-card p-6 shadow-sm">
        <div className="text-center">
          <LogoMark variant="light" className="mx-auto h-10 dark:hidden" />
          <LogoMark variant="dark" className="mx-auto hidden h-10 dark:block" />
          <h1 className="mt-3 font-display text-lg font-bold">
            {demo.outlet.name}
          </h1>
          <p className="text-xs text-muted-foreground">{demo.outlet.address}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {formatDateTime(order.placedAt)} · {order.pointLabel} · {order.number}
          </p>
        </div>
        <Separator className="my-4 border-dashed" />
        <ul className="space-y-1.5 text-sm">
          {order.items.map((i, idx) => (
            <li key={idx}>
              <div className="flex justify-between gap-3">
                <span>
                  {i.qty}× {i.name}
                </span>
                <span className="tabular-nums">{formatINR(i.lineTotalPaise)}</span>
              </div>
              {(i.variantLabel || i.options.length > 0) && (
                <p className="pl-4 text-xs text-muted-foreground">
                  {[i.variantLabel, ...i.options].filter(Boolean).join(" · ")}
                </p>
              )}
            </li>
          ))}
        </ul>
        <Separator className="my-4 border-dashed" />
        <div className="space-y-1 text-sm">
          <div className="flex justify-between text-muted-foreground">
            <span>Subtotal</span>
            <span className="tabular-nums">{formatINR(order.subtotalPaise)}</span>
          </div>
          <div className="flex justify-between text-muted-foreground">
            <span>GST (5%)</span>
            <span className="tabular-nums">
              {formatINR(order.taxPaise, { exact: true })}
            </span>
          </div>
          <div className="mt-2 flex justify-between font-display text-lg font-bold">
            <span>Total</span>
            <span className="tabular-nums">
              {formatINR(order.totalPaise, { exact: true })}
            </span>
          </div>
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Payment</span>
            <span>
              {order.paymentMethod === "ONLINE"
                ? `Online — ${order.paymentStatus === "CAPTURED" ? "paid" : order.paymentStatus.toLowerCase()}`
                : order.paymentMethod === "CASH"
                  ? "Cash at counter"
                  : "Pay at counter"}
            </span>
          </div>
        </div>
        <Separator className="my-4 border-dashed" />
        <p className="text-center text-xs text-muted-foreground">
          Thank you for visiting {demo.business.tradingName}.
          <br />
          Powered by Servora
        </p>
      </div>
      <PrintButton>
        <Printer className="h-4 w-4" /> Print receipt
      </PrintButton>
    </div>
  );
}
