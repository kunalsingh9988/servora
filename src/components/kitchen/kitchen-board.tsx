"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Volume2, VolumeX, Wifi, WifiOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatINR } from "@/lib/money";
import { minutesSince } from "@/lib/dates";
import type { Order, OrderStatus } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { PaymentStatusBadge } from "@/components/ops/status-badge";

export const COLUMNS: { status: OrderStatus; label: string; accent: string }[] = [
  { status: "PLACED", label: "New", accent: "bg-primary" },
  { status: "ACCEPTED", label: "Accepted", accent: "bg-info" },
  { status: "PREPARING", label: "Preparing", accent: "bg-warning" },
  { status: "READY", label: "Ready", accent: "bg-success" },
];

export const NEXT: Partial<Record<OrderStatus, { label: string; to: OrderStatus }>> = {
  PLACED: { label: "Accept", to: "ACCEPTED" },
  ACCEPTED: { label: "Start preparing", to: "PREPARING" },
  PREPARING: { label: "Mark ready", to: "READY" },
  READY: { label: "Handed off", to: "SERVED" },
};

export function TicketCard({
  order,
  onAdvance,
  onReject,
}: {
  order: Order;
  onAdvance: (o: Order) => void;
  onReject: (o: Order) => void;
}) {
  const [age, setAge] = useState(minutesSince(order.placedAt));
  useEffect(() => {
    const t = setInterval(() => setAge(minutesSince(order.placedAt)), 30_000);
    return () => clearInterval(t);
  }, [order.placedAt]);

  const next = NEXT[order.status];
  return (
    <Card className={cn(age >= 15 && "border-warning")}>
      <CardHeader className="p-4 pb-2">
        <div className="flex items-center justify-between">
          <span className="font-display text-xl font-extrabold">{order.number}</span>
          <Badge variant={age >= 15 ? "warning" : "muted"}>{age}m</Badge>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">{order.pointLabel}</span>
          <PaymentStatusBadge status={order.paymentStatus} />
        </div>
      </CardHeader>
      <CardContent className="p-4 pt-1">
        <ul className="space-y-2 text-sm">
          {order.items.map((i, idx) => (
            <li key={idx}>
              <p className="font-medium">
                <span className="mr-1.5 inline-flex h-5 w-6 items-center justify-center rounded bg-secondary text-xs font-bold text-secondary-foreground">
                  {i.qty}
                </span>
                {i.name}
              </p>
              {(i.variantLabel || i.options.length > 0) && (
                <p className="pl-8 text-xs text-muted-foreground">
                  {[i.variantLabel, ...i.options].filter(Boolean).join(" · ")}
                </p>
              )}
              {i.notes && (
                <p className="pl-8 text-xs font-semibold text-warning-foreground bg-warning/20 rounded px-1.5 py-0.5 mt-0.5 inline-block ml-8">
                  ⚠ {i.notes}
                </p>
              )}
            </li>
          ))}
        </ul>
        <p className="mt-2 text-right text-xs text-muted-foreground tabular-nums">
          {formatINR(order.totalPaise, { exact: true })}
        </p>
        <div className="mt-3 flex gap-2">
          {order.status === "PLACED" && (
            <Button
              variant="outline"
              size="sm"
              className="flex-1"
              onClick={() => onReject(order)}
            >
              Reject
            </Button>
          )}
          {next && (
            <Button
              size="sm"
              className="flex-1"
              variant={order.status === "PREPARING" ? "success" : "default"}
              onClick={() => onAdvance(order)}
            >
              {next.label}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export function KitchenBoard({ initialOrders }: { initialOrders: Order[] }) {
  const [orders, setOrders] = useState(initialOrders);
  const [sound, setSound] = useState(false);
  const [online, setOnline] = useState(true);

  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);

  function advance(o: Order) {
    const next = NEXT[o.status];
    if (!next) return;
    setOrders((os) =>
      next.to === "SERVED"
        ? os.filter((x) => x.id !== o.id)
        : os.map((x) => (x.id === o.id ? { ...x, status: next.to } : x)),
    );
    toast.success(`${o.number} → ${next.to.toLowerCase()} (demo)`);
  }
  function reject(o: Order) {
    setOrders((os) => os.filter((x) => x.id !== o.id));
    toast.error(`${o.number} rejected (demo)`);
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <p
          role="status"
          className={cn(
            "flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium",
            online
              ? "bg-success/10 text-success"
              : "bg-destructive/10 text-destructive",
          )}
        >
          {online ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
          {online ? "Connected — live" : "Offline — will resync"}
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
          const tickets = orders.filter((o) => o.status === col.status);
          return (
            <section key={col.status} aria-label={col.label}>
              <div className="mb-3 flex items-center gap-2">
                <span className={cn("h-2.5 w-2.5 rounded-full", col.accent)} />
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
      <p className="mt-4 text-xs text-muted-foreground">
        Demo board — production syncs via realtime events with polling fallback; out-of-order events never regress a ticket.
      </p>
    </div>
  );
}
