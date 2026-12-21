"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Minus, Plus, Star } from "lucide-react";
import { toast } from "sonner";
import { useLang } from "@/lib/i18n";
import { formatINR } from "@/lib/money";
import type { MenuItem } from "@/lib/types";
import { DietDot } from "./diet-dot";
import { useCart } from "./cart-store";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";

export function ItemDetail({ item }: { item: MenuItem }) {
  const { t, locale } = useLang();
  const router = useRouter();
  const add = useCart((s) => s.add);

  const [variantId, setVariantId] = useState<string | undefined>(
    item.variants?.find((v) => v.available)?.id,
  );
  const [selected, setSelected] = useState<Record<string, string[]>>(() => {
    // pre-select required single-choice groups to their first available option
    const init: Record<string, string[]> = {};
    for (const g of item.optionGroups ?? []) {
      if (g.required && g.max === 1) {
        const first = g.options.find((o) => o.available);
        if (first) init[g.id] = [first.id];
      } else init[g.id] = [];
    }
    return init;
  });
  const [qty, setQty] = useState(1);
  const [notes, setNotes] = useState("");

  const variant = item.variants?.find((v) => v.id === variantId);
  const unitPaise = useMemo(() => {
    let p = variant?.pricePaise ?? item.pricePaise;
    for (const g of item.optionGroups ?? [])
      for (const optId of selected[g.id] ?? []) {
        const opt = g.options.find((o) => o.id === optId);
        if (opt) p += opt.priceDeltaPaise;
      }
    return p;
  }, [item, variant, selected]);

  const missingRequired = (item.optionGroups ?? []).filter(
    (g) => g.required && (selected[g.id]?.length ?? 0) < g.min,
  );

  function toggleOption(groupId: string, optionId: string, max: number) {
    setSelected((s) => {
      const cur = s[groupId] ?? [];
      if (cur.includes(optionId))
        return { ...s, [groupId]: cur.filter((o) => o !== optionId) };
      if (max === 1) return { ...s, [groupId]: [optionId] };
      if (cur.length >= max) {
        toast.error(t("item.chooseUpTo", { n: max }));
        return s;
      }
      return { ...s, [groupId]: [...cur, optionId] };
    });
  }

  const name = locale === "hi" && item.nameHi ? item.nameHi : item.name;
  const optionLabels = (item.optionGroups ?? []).flatMap((g) =>
    (selected[g.id] ?? []).map(
      (id) => g.options.find((o) => o.id === id)?.label ?? "",
    ),
  );

  return (
    <div className="p-4">
      <div className="relative flex h-40 items-center justify-center overflow-hidden rounded-2xl bg-accent" aria-hidden>
        {item.imageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.imageUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />
        )}
        <span className="font-display text-4xl font-extrabold text-accent-foreground/25">
          {item.name.slice(0, 1)}
        </span>
      </div>

      <div className="mt-4 flex items-start gap-2">
        <DietDot flag={item.dietary} className="mt-1" />
        <div>
          <h1 className="font-display text-xl font-bold leading-tight">
            {name}
            {item.popular && (
              <Badge variant="warning" className="ml-2 align-middle">
                <Star className="h-3 w-3 fill-current" /> {t("menu.popular")}
              </Badge>
            )}
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">{item.description}</p>
          {item.allergens && (
            <p className="mt-2 text-xs text-muted-foreground">
              {t("item.allergenNotice")} ({item.allergens.join(", ")})
            </p>
          )}
        </div>
      </div>

      {item.variants && (
        <fieldset className="mt-6">
          <legend className="mb-2 text-sm font-semibold">{t("item.required") === "Required" ? "Size" : "Size"}</legend>
          <RadioGroup
            value={variantId}
            onValueChange={setVariantId}
            className="space-y-2"
          >
            {item.variants.map((v) => (
              <label
                key={v.id}
                className={cn(
                  "flex items-center justify-between rounded-lg border p-3",
                  !v.available && "opacity-50",
                  variantId === v.id && "border-primary bg-brand-tint/70",
                )}
              >
                <span className="flex items-center gap-2.5 text-sm">
                  <RadioGroupItem value={v.id} disabled={!v.available} />
                  {v.label}
                </span>
                <span className="text-sm font-semibold tabular-nums">
                  {formatINR(v.pricePaise)}
                </span>
              </label>
            ))}
          </RadioGroup>
        </fieldset>
      )}

      {(item.optionGroups ?? []).map((g) => (
        <fieldset key={g.id} className="mt-6">
          <legend className="mb-1 flex items-center gap-2 text-sm font-semibold">
            {g.label}
            {g.required ? (
              <Badge variant="secondary">{t("item.required")}</Badge>
            ) : (
              <Badge variant="muted">
                {t("item.chooseUpTo", { n: g.max })}
              </Badge>
            )}
          </legend>
          <div className="space-y-2">
            {g.options.map((opt) => {
              const checked = selected[g.id]?.includes(opt.id) ?? false;
              return (
                <label
                  key={opt.id}
                  className={cn(
                    "flex items-center justify-between rounded-lg border p-3",
                    !opt.available && "opacity-50",
                    checked && "border-primary bg-brand-tint/70",
                  )}
                >
                  <span className="flex items-center gap-2.5 text-sm">
                    <Checkbox
                      checked={checked}
                      disabled={!opt.available}
                      onCheckedChange={() =>
                        toggleOption(g.id, opt.id, g.max)
                      }
                      aria-label={opt.label}
                    />
                    {opt.label}
                  </span>
                  <span className="text-sm tabular-nums text-muted-foreground">
                    {opt.priceDeltaPaise > 0 ? `+${formatINR(opt.priceDeltaPaise)}` : "—"}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>
      ))}

      <div className="mt-6">
        <Label htmlFor="notes">{t("item.instructions")}</Label>
        <Textarea
          id="notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value.slice(0, 200))}
          placeholder={t("item.instructionsHint")}
          className="mt-1.5"
          rows={2}
          maxLength={200}
        />
      </div>

      <div className="safe-bottom sticky bottom-0 mt-6 flex items-center gap-3 border-t bg-background py-4">
        <div className="flex items-center rounded-lg border">
          <button
            className="flex h-11 w-11 items-center justify-center"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            aria-label="Decrease quantity"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="w-8 text-center font-semibold tabular-nums">{qty}</span>
          <button
            className="flex h-11 w-11 items-center justify-center"
            onClick={() => setQty((q) => Math.min(10, q + 1))}
            aria-label="Increase quantity"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
        <Button
          className="h-11 flex-1 text-base"
          disabled={missingRequired.length > 0}
          onClick={() => {
            add({
              itemId: item.id,
              name: item.name,
              unitPricePaise: unitPaise,
              qty,
              variantLabel: variant?.label,
              options: optionLabels.filter(Boolean),
              notes: notes || undefined,
              dietary: item.dietary,
            });
            toast.success(`${name} — ${t("item.addToCart")}`);
            router.push("/menu");
          }}
        >
          {t("item.addToCart")} · {formatINR(unitPaise * qty)}
        </Button>
      </div>
    </div>
  );
}
