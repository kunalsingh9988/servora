"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CreditCard, HandCoins, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { useLang } from "@/lib/i18n";
import { formatINR } from "@/lib/money";
import { useCart } from "./cart-store";
import { useGuestSession, useLiveOrders, useWorkspace } from "@/components/merchant/workspace-store";
import { useMerchantProfile } from "@/components/merchant/profile-store";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";

const TAX_RATE = 0.05;

export function CheckoutView() {
  const { t } = useLang();
  const router = useRouter();
  const lines = useCart((s) => s.lines);
  const clear = useCart((s) => s.clear);
  const [method, setMethod] = useState<"COUNTER" | "ONLINE">("COUNTER");
  const [name, setName] = useState("");
  const [placing, setPlacing] = useState(false);

  const subtotal = lines.reduce((s, l) => s + l.unitPricePaise * l.qty, 0);
  const tax = Math.round(subtotal * TAX_RATE);
  const total = subtotal + tax;

  function placeOrder() {
    setPlacing(true);
    // Demo: simulate server round-trip + idempotent order creation
    setTimeout(() => {
      // Workspace guests order for real (browser-local): the ticket lands on
      // the owner's merchant orders list and kitchen board instantly.
      const session = useGuestSession.getState();
      const wsState = useWorkspace.getState();
      const ownerOrdering =
        useMerchantProfile.getState().profile != null &&
        wsState.items.some((i) => i.published) &&
        !session.tableToken?.startsWith("svqr");
      if (session.tableToken?.startsWith("wsqr_") || ownerOrdering) {
        const fallbackTable = wsState.tables[0];
        const order = useLiveOrders.getState().placeOrder({
          tableToken: session.tableToken ?? "ws_direct",
          tableLabel: session.tableLabel ?? fallbackTable?.label ?? "Counter",
          guestName: name.trim() || undefined,
          lines: lines.map((l) => ({
            name: l.variantLabel ? `${l.name} (${l.variantLabel})` : l.name,
            qty: l.qty,
            unitPricePaise: l.unitPricePaise,
            options: l.options,
            notes: l.notes,
          })),
          subtotalPaise: subtotal,
          taxPaise: tax,
          totalPaise: total,
          paymentMethod: method,
        });
        clear();
        toast.success("Order sent to the kitchen");
        router.push(`/orders/${order.token}`);
        return;
      }
      clear();
      toast.success("Order placed (demo)");
      router.push("/orders/tok_ord_1042");
    }, 900);
  }

  if (lines.length === 0)
    return (
      <div className="px-4 py-24 text-center">
        <h1 className="font-display text-xl font-bold">{t("cart.empty")}</h1>
        <Button className="mt-6" asChild>
          <Link href="/menu">{t("cart.browse")}</Link>
        </Button>
      </div>
    );

  return (
    <div className="p-4">
      <h1 className="font-display text-xl font-bold">{t("checkout.title")}</h1>

      <div className="mt-4 space-y-2.5">
        <Label htmlFor="guest-name">{t("checkout.nameOptional")}</Label>
        <Input
          id="guest-name"
          value={name}
          onChange={(e) => setName(e.target.value.slice(0, 60))}
          maxLength={60}
          autoComplete="name"
        />
      </div>

      <fieldset className="mt-6">
        <legend className="mb-2 text-sm font-semibold">Payment method</legend>
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => setMethod("COUNTER")}
            className={cn(
              "flex w-full items-start gap-3 rounded-xl border p-4 text-left",
              method === "COUNTER" && "border-primary bg-brand-tint/70",
            )}
          >
            <HandCoins className="mt-0.5 h-5 w-5 shrink-0 text-primary dark:text-brand-lavender" />
            <span>
              <span className="flex items-center gap-2 text-sm font-semibold">
                {t("checkout.payCounter")}
                <Badge variant="secondary">Recommended</Badge>
              </span>
              <span className="mt-0.5 block text-xs text-muted-foreground">
                {t("checkout.payCounterHint")}
              </span>
            </span>
          </button>
          <button
            type="button"
            disabled
            aria-disabled
            className="flex w-full cursor-not-allowed items-start gap-3 rounded-xl border p-4 text-left opacity-60"
          >
            <CreditCard className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" />
            <span>
              <span className="flex items-center gap-2 text-sm font-semibold">
                {t("checkout.payOnline")}
                <Badge variant="muted">Disabled</Badge>
              </span>
              <span className="mt-0.5 block text-xs text-muted-foreground">
                {t("checkout.payOnlineHint")}
              </span>
            </span>
          </button>
        </div>
        <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
          <ShieldCheck className="h-3.5 w-3.5" />
          {t("checkout.demoNotice")}
        </p>
      </fieldset>

      <div className="mt-6 rounded-xl border bg-muted/40 p-4">
        <ul className="space-y-1.5 text-sm">
          {lines.map((l) => (
            <li key={l.key} className="flex justify-between gap-3">
              <span className="text-muted-foreground">
                {l.qty}× {l.name}
                {l.variantLabel ? ` (${l.variantLabel})` : ""}
              </span>
              <span className="tabular-nums">{formatINR(l.unitPricePaise * l.qty)}</span>
            </li>
          ))}
        </ul>
        <Separator className="my-3" />
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">{t("cart.subtotal")}</span>
          <span className="tabular-nums">{formatINR(subtotal)}</span>
        </div>
        <div className="mt-1 flex justify-between text-sm">
          <span className="text-muted-foreground">{t("cart.tax")} (5%)</span>
          <span className="tabular-nums">{formatINR(tax, { exact: true })}</span>
        </div>
        <Separator className="my-3" />
        <div className="flex justify-between font-display text-lg font-bold">
          <span>{t("cart.total")}</span>
          <span className="tabular-nums">{formatINR(total, { exact: true })}</span>
        </div>
      </div>

      <Button
        className="safe-bottom mt-5 h-12 w-full text-base"
        disabled={placing}
        onClick={placeOrder}
      >
        {placing ? "Placing…" : `${t("checkout.placeOrder")} · ${formatINR(total, { exact: true })}`}
      </Button>
      <p className="mt-3 text-center text-xs text-muted-foreground">
        Ordering is idempotent — refresh or double-tap won&apos;t duplicate your order.
      </p>
    </div>
  );
}
