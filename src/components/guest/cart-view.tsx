"use client";

import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { formatINR } from "@/lib/money";
import { useCart } from "./cart-store";
import { DietDot } from "./diet-dot";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { MAX_QTY_PER_LINE } from "@/lib/constants";

const TAX_RATE = 0.05; // demo GST — real config comes from outlet tax_policy

export function CartView() {
  const { t } = useLang();
  const lines = useCart((s) => s.lines);
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  const subtotal = useCart((s) =>
    s.lines.reduce((sum, l) => sum + l.unitPricePaise * l.qty, 0),
  );
  const tax = Math.round(subtotal * TAX_RATE);

  if (lines.length === 0)
    return (
      <div className="flex flex-col items-center px-4 py-24 text-center">
        <ShoppingBag className="h-10 w-10 text-muted-foreground/50" />
        <h1 className="mt-4 font-display text-xl font-bold">{t("cart.empty")}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t("cart.emptyHint")}</p>
        <Button className="mt-6" asChild>
          <Link href="/menu">{t("cart.browse")}</Link>
        </Button>
      </div>
    );

  return (
    <div className="p-4">
      <h1 className="font-display text-xl font-bold">{t("cart.title")}</h1>
      <ul className="mt-4 space-y-3">
        {lines.map((l) => (
          <li key={l.key} className="rounded-xl border p-3.5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2">
                <DietDot flag={l.dietary} className="mt-0.5" />
                <div>
                  <p className="text-sm font-semibold leading-tight">{l.name}</p>
                  {(l.variantLabel || l.options.length > 0) && (
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {[l.variantLabel, ...l.options].filter(Boolean).join(" · ")}
                    </p>
                  )}
                  {l.notes && (
                    <p className="mt-0.5 text-xs italic text-muted-foreground">
                      “{l.notes}”
                    </p>
                  )}
                </div>
              </div>
              <button
                onClick={() => remove(l.key)}
                aria-label={`Remove ${l.name}`}
                className="rounded-md p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-3 flex items-center justify-between">
              <div className="flex items-center rounded-lg border">
                <button
                  className="flex h-9 w-9 items-center justify-center"
                  onClick={() => setQty(l.key, l.qty - 1)}
                  aria-label="Decrease"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-7 text-center text-sm font-semibold tabular-nums">
                  {l.qty}
                </span>
                <button
                  className="flex h-9 w-9 items-center justify-center"
                  onClick={() => setQty(l.key, l.qty + 1)}
                  aria-label={t("cart.maxQty", { n: MAX_QTY_PER_LINE })}
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className="text-sm font-semibold tabular-nums">
                {formatINR(l.unitPricePaise * l.qty)}
              </p>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-5 rounded-xl border bg-muted/40 p-4">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">{t("cart.subtotal")}</span>
          <span className="tabular-nums">{formatINR(subtotal)}</span>
        </div>
        <div className="mt-1.5 flex justify-between text-sm">
          <span className="text-muted-foreground">{t("cart.tax")} (5%)</span>
          <span className="tabular-nums">{formatINR(tax, { exact: true })}</span>
        </div>
        <Separator className="my-3" />
        <div className="flex justify-between font-display text-base font-bold">
          <span>{t("cart.total")}</span>
          <span className="tabular-nums">{formatINR(subtotal + tax, { exact: true })}</span>
        </div>
      </div>

      <Button className="safe-bottom mt-4 h-12 w-full text-base" asChild>
        <Link href="/checkout">{t("cart.checkout")}</Link>
      </Button>
      <p className="mt-3 text-center text-xs text-muted-foreground">
        Prices are confirmed again by the server at checkout.
      </p>
    </div>
  );
}
