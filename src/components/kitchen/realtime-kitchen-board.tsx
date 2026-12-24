"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Volume2, VolumeX, Wifi, WifiOff } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { mapOrder } from "@/lib/order-mapper";
import type { Order, OrderStatus } from "@/lib/types";
import { COLUMNS, NEXT, TicketCard } from "@/components/kitchen/kitchen-board";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

/**
 * Live kitchen board — postgres changes stream in over Realtime with the
 * owner's session (RLS-scoped), mutations write straight back. Multiple
 * screens stay in sync with zero refresh.
 */
export function RealtimeKitchenBoard({
  outletId,
  initialOrders,
}: {
  outletId: string;
  initialOrders: Order[];
}) {
  const [orders, setOrders] = useState(initialOrders);
  const [sound, setSound] = useState(false);
  const [online, setOnline] = useState(true);

  useEffect(() => {
    const supabase = createClient();

    // catch-up: realtime never replays what a dropped or slow connection
    // missed, so re-read the truth on (re)subscribe and on a slow interval.
    async function refetch() {
      const { data } = await supabase
        .from("orders")
        .select("*")
        .eq("outlet_id", outletId)
        .order("placed_at", { ascending: false })
        .limit(100);
      if (data) setOrders(data.map((o) => mapOrder(o as Parameters<typeof mapOrder>[0])));
    }
    const poll = setInterval(refetch, 30000);

    const channel = supabase
      .channel(`kds-${outletId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "orders", filter: `outlet_id=eq.${outletId}` },
        (payload) => {
          if (payload.eventType === "INSERT") {
            const o = mapOrder(payload.new as Parameters<typeof mapOrder>[0]);
            setOrders((os) => [o, ...os]);
            if (sound) {
              try {
                new Audio("/sounds/new-order.mp3").play().catch(() => {});
              } catch { /* audio unsupported */ }
            }
            toast.success(`New order ${o.number} — ${o.pointLabel}`);
          } else if (payload.eventType === "UPDATE") {
            const o = mapOrder(payload.new as Parameters<typeof mapOrder>[0]);
            setOrders((os) => os.map((x) => (x.id === o.id ? o : x)));
          } else if (payload.eventType === "DELETE") {
            setOrders((os) => os.filter((x) => x.id !== (payload.old as { id: string }).id));
          }
        },
      )
      .subscribe((status) => {
        setOnline(status === "SUBSCRIBED");
        if (status === "SUBSCRIBED") refetch();
      });
    return () => {
      clearInterval(poll);
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [outletId, sound]);

  async function advance(o: Order) {
    const next = NEXT[o.status];
    if (!next) return;
    const supabase = createClient();
    const { error } = await supabase
      .from("orders")
      .update({ status: next.to, updated_at: new Date().toISOString() })
      .eq("id", o.id);
    if (error) return toast.error("Couldn't update — check your connection");
    toast.success(`${o.number} → ${next.to.toLowerCase()}`);
    // realtime echo updates the state; update optimistically too
    setOrders((os) => os.map((x) => (x.id === o.id ? { ...x, status: next.to } : x)));
  }

  async function reject(o: Order) {
    const supabase = createClient();
    const { error } = await supabase
      .from("orders")
      .update({ status: "CANCELLED", updated_at: new Date().toISOString() })
      .eq("id", o.id);
    if (error) return toast.error("Couldn't update — try again");
    toast.error(`${o.number} rejected`);
    setOrders((os) => os.map((x) => (x.id === o.id ? { ...x, status: "CANCELLED" as OrderStatus } : x)));
  }

  const live = orders.filter((o) => !["SERVED", "COMPLETED", "CANCELLED"].includes(o.status));

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <p
          role="status"
          className={
            online
              ? "flex items-center gap-1.5 rounded-full bg-success/10 px-3 py-1 text-xs font-medium text-success"
              : "flex items-center gap-1.5 rounded-full bg-destructive/10 px-3 py-1 text-xs font-medium text-destructive"
          }
        >
          {online ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
          {online ? "Connected — realtime" : "Reconnecting…"}
        </p>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setSound((s) => !s)}
          aria-pressed={sound}
        >
          {sound ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          {sound ? "Sound on" : "Sound off"}
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {COLUMNS.map((col) => {
          const tickets = live.filter((o) => o.status === col.status);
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
                  <TicketCard key={o.id} order={o} onAdvance={advance} onReject={reject} />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
