"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { Order } from "@/lib/types";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";

const NEXT: Record<string, { label: string; to: string; variant: "default" | "secondary" | "success" }[]> = {
  PLACED: [
    { label: "Accept order", to: "ACCEPTED", variant: "default" },
    { label: "Reject", to: "CANCELLED", variant: "secondary" },
  ],
  ACCEPTED: [{ label: "Start preparing", to: "PREPARING", variant: "default" }],
  PREPARING: [{ label: "Mark ready", to: "READY", variant: "success" }],
  READY: [{ label: "Mark served", to: "SERVED", variant: "success" }],
  SERVED: [{ label: "Complete", to: "COMPLETED", variant: "secondary" }],
};

/** Real transitions — write straight to the orders row under RLS. */
export function RealOrderActions({ order }: { order: Order }) {
  const [status, setStatus] = useState(order.status);
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const actions = NEXT[status] ?? [];

  async function advance(to: string, label: string) {
    setBusy(true);
    const supabase = createClient();
    const { error } = await supabase
      .from("orders")
      .update({ status: to, updated_at: new Date().toISOString() })
      .eq("id", order.id);
    setBusy(false);
    if (error) return toast.error("Couldn't update — try again");
    setStatus(to as Order["status"]);
    toast.success(label.replace(/^(Accept|Start|Mark) /, "") + " — guest sees it live");
    router.refresh();
  }

  return (
    <div className="space-y-2">
      {actions.length === 0 && (
        <p className="text-sm text-muted-foreground">This order is in a terminal state.</p>
      )}
      {actions.map((a) => (
        <Button
          key={a.to}
          variant={a.variant}
          className="w-full"
          disabled={busy}
          onClick={() => advance(a.to, a.label)}
        >
          {a.label}
        </Button>
      ))}
    </div>
  );
}
