"use client";

import { useState } from "react";
import { toast } from "sonner";
import type { Order } from "@/lib/types";
import { Button } from "@/components/ui/button";

const NEXT: Record<string, { label: string; to: string; variant: "default" | "secondary" | "success" }[]> = {
  PLACED: [
    { label: "Accept order", to: "ACCEPTED", variant: "default" },
    { label: "Reject", to: "REJECTED", variant: "secondary" },
  ],
  ACCEPTED: [{ label: "Start preparing", to: "PREPARING", variant: "default" }],
  PREPARING: [{ label: "Mark ready", to: "READY", variant: "success" }],
  READY: [{ label: "Mark served", to: "SERVED", variant: "success" }],
  SERVED: [{ label: "Complete", to: "COMPLETED", variant: "secondary" }],
};

/** Demo transitions — production sends expectedVersion and gets 409 on stale state. */
export function OrderActions({ order }: { order: Order }) {
  const [status, setStatus] = useState(order.status);
  const actions = NEXT[status] ?? [];

  return (
    <div className="space-y-2">
      {actions.length === 0 && (
        <p className="text-sm text-muted-foreground">
          This order is in a terminal state.
        </p>
      )}
      {actions.map((a) => (
        <Button
          key={a.to}
          variant={a.variant}
          className="w-full"
          onClick={() => {
            setStatus(a.to as Order["status"]);
            toast.success(`Order ${a.to.toLowerCase()} (demo)`);
          }}
        >
          {a.label}
        </Button>
      ))}
      {status !== order.status && (
        <p className="text-xs text-muted-foreground">
          Demo: status is now {status} — transitions validate role + version on
          the server in production.
        </p>
      )}
    </div>
  );
}
