"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, QrCode, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { PointType, ServicePoint } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Point = ServicePoint & { qrToken: string | null; seats: number };

export function PointsManager({
  outletId,
  initialPoints,
}: {
  outletId: string;
  initialPoints: Point[];
}) {
  const router = useRouter();
  const [points, setPoints] = useState(initialPoints);
  const [label, setLabel] = useState("");
  const [type, setType] = useState<PointType>("TABLE");
  const [busy, setBusy] = useState(false);

  async function add() {
    if (!label.trim()) return toast.error("Give the point a label");
    setBusy(true);
    const supabase = createClient();
    const { data, error } = await supabase
      .from("service_points")
      .insert({ outlet_id: outletId, type, label: label.trim(), seats: type === "COUNTER" ? 0 : 4 })
      .select()
      .single();
    setBusy(false);
    if (error) return toast.error("Couldn't save — try again");
    setPoints((p) => [
      ...p,
      { id: data.id, outletId, type: data.type, label: data.label, active: true, qrToken: data.qr_token, seats: data.seats },
    ]);
    setLabel("");
    toast.success(`${label.trim()} added — generate its QR from the QR page`);
    router.refresh();
  }

  async function remove(id: string, pointLabel: string) {
    const supabase = createClient();
    const { error } = await supabase.from("service_points").delete().eq("id", id);
    if (error) return toast.error("Couldn't remove — try again");
    setPoints((p) => p.filter((x) => x.id !== id));
    toast.success(`${pointLabel} removed`);
    router.refresh();
  }

  if (points.length === 0)
    return (
      <div className="flex flex-col items-center rounded-2xl border border-dashed py-14 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
          <QrCode className="h-5 w-5 text-muted-foreground" />
        </span>
        <p className="mt-4 font-display text-base font-bold">No service points yet</p>
        <p className="mt-1 max-w-xs text-sm text-muted-foreground">
          Tables, counters and rooms guests order from — add them here or via
          the setup wizard.
        </p>
        <Button className="mt-5" variant="outline" asChild>
          <Link href="/merchant/onboarding">Open setup wizard</Link>
        </Button>
      </div>
    );

  return (
    <div>
      <div className="mb-4 flex max-w-md flex-wrap items-center gap-2">
        <Input
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder="New point label — e.g. Table 9"
          aria-label="New service point label"
          className="min-w-40 flex-1"
        />
        <Select value={type} onValueChange={(v) => setType(v as PointType)}>
          <SelectTrigger className="w-28" aria-label="Point type">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="TABLE">Table</SelectItem>
            <SelectItem value="COUNTER">Counter</SelectItem>
            <SelectItem value="ROOM">Room</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="outline" onClick={add} disabled={busy}>
          <Plus className="h-4 w-4" /> Add
        </Button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {points.map((t) => (
          <Card key={t.id}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <p className="font-display text-base font-bold">{t.label}</p>
                <Badge variant="muted">{t.type.toLowerCase()}</Badge>
              </div>
              <div className="mt-3 flex items-center justify-between text-sm">
                <span className="text-xs text-muted-foreground">No active session</span>
                {t.seats > 0 && (
                  <span className="text-xs text-muted-foreground">{t.seats} seats</span>
                )}
              </div>
              <div className="mt-3 flex items-center gap-2">
                <Badge variant={t.qrToken ? "success" : "muted"}>
                  {t.qrToken ? "QR active" : "QR pending"}
                </Badge>
                <Button
                  variant="ghost"
                  size="icon"
                  className="ml-auto h-7 w-7"
                  onClick={() => remove(t.id, t.label)}
                  aria-label={`Remove ${t.label}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
