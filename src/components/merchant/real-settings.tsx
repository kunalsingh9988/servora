"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/** Live settings — edits write straight to the tenant/outlet rows under RLS. */
export function RealSettings({
  tenantId,
  outletId,
  tradingName,
  city,
  outletName,
}: {
  tenantId: string;
  outletId: string;
  tradingName: string;
  city: string;
  outletName: string;
}) {
  const [biz, setBiz] = useState(tradingName);
  const [c, setC] = useState(city);
  const [out, setOut] = useState(outletName);
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function save() {
    if (!biz.trim() || !out.trim()) return toast.error("Names can't be empty");
    setBusy(true);
    const supabase = createClient();
    const [{ error: e1 }, { error: e2 }] = await Promise.all([
      supabase.from("tenants").update({ trading_name: biz.trim(), city: c.trim() || null }).eq("id", tenantId),
      supabase.from("outlets").update({ name: out.trim(), city: c.trim() || null }).eq("id", outletId),
    ]);
    setBusy(false);
    if (e1 || e2) return toast.error("Couldn't save — try again");
    toast.success("Settings saved");
    window.dispatchEvent(new Event("servora:identity-refresh"));
    router.refresh();
  }

  const dirty = biz !== tradingName || c !== city || out !== outletName;

  return (
    <div className="grid max-w-3xl gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Business</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="trading">Trading name</Label>
              <Input id="trading" value={biz} onChange={(e) => setBiz(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="city">City</Label>
              <Input id="city" value={c} onChange={(e) => setC(e.target.value)} placeholder="e.g. Bhilai" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="tz">Timezone</Label>
              <Input id="tz" value="Asia/Kolkata" readOnly />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cur">Currency</Label>
              <Input id="cur" value="INR ₹" readOnly />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Outlet</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="outname">Outlet name</Label>
            <Input id="outname" value={out} onChange={(e) => setOut(e.target.value)} />
          </div>
          <Button size="sm" onClick={save} disabled={busy || !dirty}>
            {busy ? "Saving…" : "Save settings"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
