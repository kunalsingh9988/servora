"use client";

import { useMounted } from "@/lib/use-mounted";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BellRing,
  ClipboardList,
  Receipt,
  ShoppingBag,
  UtensilsCrossed,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useLang } from "@/lib/i18n";
import { useCart } from "./cart-store";
import { useGuestSession, useLiveOrders } from "@/components/merchant/workspace-store";
import { useMerchantProfile } from "@/components/merchant/profile-store";
import { demo } from "@/server/demo";
import { formatINR } from "@/lib/money";
import { DEMO_POINT_LABEL } from "@/lib/constants";
import { DemoBanner } from "@/components/layout/demo-banner";
import { Badge } from "@/components/ui/badge";

const nav = [
  { href: "/menu", key: "nav.menu" as const, icon: UtensilsCrossed },
  { href: "/orders/tok_ord_1042", key: "nav.orders" as const, icon: ClipboardList },
  { href: "/bill", key: "nav.bill" as const, icon: Receipt },
  { href: "/help", key: "nav.help" as const, icon: BellRing },
];

export function GuestShell({ children }: { children: React.ReactNode }) {
  const { t, locale, setLocale } = useLang();
  const pathname = usePathname();
  const count = useCart((s) => s.lines.reduce((n, l) => n + l.qty, 0));
  const subtotal = useCart((s) =>
    s.lines.reduce((sum, l) => sum + l.unitPricePaise * l.qty, 0),
  );
  const tableToken = useGuestSession((s) => s.tableToken);
  const tableLabel = useGuestSession((s) => s.tableLabel);
  const businessName = useMerchantProfile((s) => s.profile?.businessName);
  const latestOrder = useLiveOrders((s) => s.orders[0]);
  const mounted = useMounted();

  const isWorkspace = mounted && tableToken?.startsWith("wsqr_");
  const outletName = isWorkspace ? (businessName ?? "Your restaurant") : demo.outlet.name;
  const pointLabel = isWorkspace ? (tableLabel ?? "") : DEMO_POINT_LABEL;
  const ordersHref = isWorkspace && latestOrder ? `/orders/${latestOrder.token}` : "/orders/tok_ord_1042";

  return (
    <div className="mx-auto flex min-h-dvh max-w-lg flex-col border-x">
      <DemoBanner />
      <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur">
        <div className="flex items-center justify-between gap-2 px-4 py-3">
          <div className="min-w-0">
            <p className="truncate font-display text-sm font-bold">
              {outletName}
            </p>
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-success" />
              {t("common.table")} · {pointLabel} ·{" "}
              <Badge variant="secondary" className="px-1.5 py-0 text-[10px]">
                {t("common.demo")}
              </Badge>
            </p>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setLocale(locale === "en" ? "hi" : "en")}
              className="rounded-lg border px-2.5 py-1.5 text-xs font-semibold"
              aria-label="Switch language"
            >
              {locale === "en" ? "हिंदी" : "EN"}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 pb-40">{children}</main>

      {/* Sticky cart CTA */}
      {count > 0 && pathname !== "/cart" && pathname !== "/checkout" && (
        <div className="fixed inset-x-0 bottom-14 z-30 mx-auto max-w-lg px-4">
          <Link
            href="/cart"
            className="flex items-center justify-between rounded-xl bg-primary px-5 py-3.5 font-semibold text-primary-foreground shadow-lg"
          >
            <span className="flex items-center gap-2 text-sm">
              <ShoppingBag className="h-4 w-4" />
              {count} item{count > 1 ? "s" : ""}
            </span>
            <span className="text-sm">{formatINR(subtotal)}</span>
          </Link>
        </div>
      )}

      {/* Bottom nav */}
      <nav
        className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-ink-border bg-ink"
        aria-label="Guest"
      >
        <div className="mx-auto grid max-w-lg grid-cols-4">
          {nav.map((n) => {
            const href = n.key === "nav.orders" ? ordersHref : n.href;
            const active =
              n.href === "/orders/tok_ord_1042"
                ? pathname.startsWith("/orders")
                : pathname.startsWith(n.href);
            return (
              <Link
                key={n.href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition-colors",
                  active ? "text-brand-lavender" : "text-ink-muted hover:text-ink-foreground",
                )}
              >
                <n.icon className="h-5 w-5" />
                {t(n.key)}
              </Link>
            );
          })}
        </div>
      </nav>

      <p className="fixed bottom-14 left-0 right-0 -z-10 text-center text-[10px] text-muted-foreground">
        {t("common.poweredBy")}
      </p>
    </div>
  );
}
