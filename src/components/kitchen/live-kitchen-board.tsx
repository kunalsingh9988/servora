"use client";

import Link from "next/link";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useMerchantProfile } from "@/components/merchant/profile-store";
import { useProfileHydrated } from "@/components/merchant/use-profile-hydrated";
import { useLiveOrders, wsOrderToOrder } from "@/components/merchant/workspace-store";
import { COLUMNS, NEXT, TicketCard } from "@/components/kitchen/kitchen-board";
import type { Order } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

/**
 * Workspace owners see their real guest orders here — written by checkout,
 * advanced by the kitchen, tracked live by the guest. No fixtures involved.
 */
export function LiveKitchenGate({
  fallback,
  empty,
}: {
  fallback: React.ReactNode;
  empty: React.ReactNode;
}) {
  const hydrated = useProfileHydrated();
  const profile = useMerchantProfile((s) => s.profile);
  const orders = useLiveOrders((s) => s.orders);
  const advanceStore = useLiveOrders((s) => s.advance);

  if (!hydrated)
    return (
      <div className="flex items-center justify-center py-14" role="status">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    );
  if (!profile) return <>{fallback}</>;

  const live = orders.filter((o) => !["SERVED", "COMPLETED", "CANCELLED"].includes(o.status));

  if (live.length === 0)
    return (
      <>
        {empty}
        <p className="mt-4 text-center text-xs text-muted-foreground">
          Tip: scan one of your table QR codes and place an order — it lands
          here in real time.
        </p>
      </>
    );

  function advance(o: Order) {
    const next = NEXT[o.status];
    if (!next) return;
    advanceStore(o.publicToken, next.to);
    toast.success(`${o.number} → ${next.to.toLowerCase()}`);
  }
  function reject(o: Order) {
    advanceStore(o.publicToken, "CANCELLED");
    toast.error(`${o.number} rejected`);
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <p className="flex items-center gap-1.5 rounded-full bg-success/10 px-3 py-1 text-xs font-medium text-success">
          <span className="h-2 w-2 animate-pulse rounded-full bg-success" />
          Live — updates instantly
        </p>
        <Button variant="outline" size="sm" asChild>
          <Link href="/merchant/orders">All orders</Link>
        </Button>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {COLUMNS.map((col) => {
          const tickets = live.map((o) => o).filter((o) => o.status === col.status);
          return (
            <section key={col.status} aria-label={col.label}>
              <div className="mb-3 flex items-center gap-2">
                <span className={`h-2.5 w-2.5 rounded-full ${col.accent}`} />
                <h2 className="font-display text-sm font-bold uppercase tracking-wide">
                  {col.label}
                </h2>
                <Badge variant="muted">{tickets.length}</Badge>
              </div>
              <div className="space-y-3">
                {tickets.length === 0 && (
                  <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
                    No tickets
                  </p>
                )}
                {tickets.map((o) => (
                  <TicketCard key={o.id} order={wsOrderToOrder(o)} onAdvance={advance} onReject={reject} />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
