"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { Leaf, Search, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLang } from "@/lib/i18n";
import { formatINR } from "@/lib/money";
import type { MenuCategory, MenuItem } from "@/lib/types";
import { DietDot } from "./diet-dot";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useCart } from "./cart-store";
import { toast } from "sonner";

function ItemRow({ item }: { item: MenuItem }) {
  const { t, locale } = useLang();
  const add = useCart((s) => s.add);
  const disabled = !item.available || item.soldOut;
  const name = locale === "hi" && item.nameHi ? item.nameHi : item.name;

  return (
    <div
      className={cn(
        "flex gap-3 border-b p-4",
        disabled && "opacity-60",
      )}
    >
      {/* Imagery — merchant photo when uploaded, placeholder otherwise */}
      <div
        className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-accent"
        aria-hidden
      >
        {item.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.imageUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <Leaf className="h-6 w-6 text-accent-foreground/40" />
        )}
        {disabled && (
          <span className="absolute inset-0 flex items-center justify-center bg-foreground/60 text-[10px] font-bold uppercase tracking-wide text-background">
            {t("menu.soldOut")}
          </span>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <DietDot flag={item.dietary} />
            <Link
              href={`/menu/item/${item.id}`}
              className="text-sm font-semibold leading-tight hover:underline"
            >
              {name}
              {item.popular && (
                <Star
                  className="ml-1 inline h-3.5 w-3.5 fill-warning text-warning"
                  aria-label={t("menu.popular")}
                />
              )}
            </Link>
          </div>
        </div>
        <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
          {item.description}
        </p>
        <div className="mt-2 flex items-center justify-between">
          <p className="text-sm font-semibold tabular-nums">
            {item.variants?.length
              ? `${t("menu.from")} ${formatINR(Math.min(...item.variants.map((v) => v.pricePaise)))}`
              : formatINR(item.pricePaise)}
          </p>
          {item.variants?.length || item.optionGroups?.length ? (
            <Button size="sm" variant="secondary" asChild disabled={disabled}>
              <Link href={`/menu/item/${item.id}`}>{t("menu.customize")}</Link>
            </Button>
          ) : (
            <Button
              size="sm"
              variant="secondary"
              disabled={disabled}
              onClick={() => {
                add({
                  itemId: item.id,
                  name: item.name,
                  unitPricePaise: item.pricePaise,
                  qty: 1,
                  options: [],
                  dietary: item.dietary,
                });
                toast.success(`${item.name} — ${t("item.addToCart")}`);
              }}
            >
              {t("menu.add")}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

export function MenuBrowser({
  sections,
}: {
  sections: { category: MenuCategory; items: MenuItem[] }[];
}) {
  const { t, locale } = useLang();
  const [query, setQuery] = useState("");
  const [activeCat, setActiveCat] = useState(sections[0]?.category.id);
  const listRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return sections;
    return sections
      .map((s) => ({
        ...s,
        items: s.items.filter(
          (i) =>
            i.name.toLowerCase().includes(q) ||
            i.description.toLowerCase().includes(q),
        ),
      }))
      .filter((s) => s.items.length > 0);
  }, [query, sections]);

  return (
    <div>
      <div className="sticky top-[57px] z-20 border-b bg-background/95 px-4 pb-3 pt-3 backdrop-blur">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("menu.search")}
            className="pl-9"
            type="search"
            aria-label={t("menu.search")}
          />
        </div>
        <div
          className="mt-3 flex gap-2 overflow-x-auto pb-1"
          role="tablist"
          aria-label={t("menu.title")}
        >
          {sections.map((s) => (
            <button
              key={s.category.id}
              role="tab"
              aria-selected={activeCat === s.category.id}
              onClick={() => {
                setActiveCat(s.category.id);
                document
                  .getElementById(`cat-${s.category.id}`)
                  ?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
              className={cn(
                "shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors",
                activeCat === s.category.id
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground",
              )}
            >
              {locale === "hi" && s.category.nameHi
                ? s.category.nameHi
                : s.category.name}
            </button>
          ))}
        </div>
      </div>

      <div ref={listRef}>
        {filtered.length === 0 && (
          <p className="px-4 py-16 text-center text-sm text-muted-foreground">
            {t("menu.empty")}
          </p>
        )}
        {filtered.map((s) => (
          <section
            key={s.category.id}
            id={`cat-${s.category.id}`}
            className="scroll-mt-28"
          >
            <h2 className="px-4 pb-1 pt-5 font-display text-base font-bold">
              {locale === "hi" && s.category.nameHi
                ? s.category.nameHi
                : s.category.name}
              <Badge variant="muted" className="ml-2 align-middle">
                {s.items.length}
              </Badge>
            </h2>
            {s.items.map((i) => (
              <ItemRow key={i.id} item={i} />
            ))}
          </section>
        ))}
      </div>
      <p className="px-4 py-8 text-center text-xs text-muted-foreground">
        {t("item.allergenNotice")}
      </p>
    </div>
  );
}
