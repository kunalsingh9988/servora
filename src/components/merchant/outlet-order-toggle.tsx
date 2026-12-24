"use client";

import { useState } from "react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { Switch } from "@/components/ui/switch";

/** Live accepting-orders switch — closing the outlet stops new orders instantly. */
export function OutletOrderToggle({ outletId, initial }: { outletId: string; initial: boolean }) {
  const [on, setOn] = useState(initial);
  const [busy, setBusy] = useState(false);

  async function toggle(v: boolean) {
    setBusy(true);
    const supabase = createClient();
    const { error } = await supabase.from("outlets").update({ accepting_orders: v }).eq("id", outletId);
    setBusy(false);
    if (error) return toast.error("Couldn't update — try again");
    setOn(v);
    toast.success(v ? "Accepting orders again" : "Outlet closed — guests can't place new orders");
  }

  return (
    <Switch
      checked={on}
      onCheckedChange={toggle}
      disabled={busy}
      aria-label="Accepting orders"
    />
  );
}
