"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { LayoutGrid, Loader2, Plus, Trash2 } from "lucide-react";
import type { PointType } from "@/lib/types";
import { useMerchantProfile } from "@/components/merchant/profile-store";
import { useProfileHydrated } from "@/components/merchant/use-profile-hydrated";
import { useWorkspace } from "@/components/merchant/workspace-store";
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

export function WorkspaceServicePoints({ fallback }: { fallback: React.ReactNode }) {
  const hydrated = useProfileHydrated();
  const profile = useMerchantProfile((s) => s.profile);
  const tables = useWorkspace((s) => s.tables);
  const addTable = useWorkspace((s) => s.addTable);
  const removeTable = useWorkspace((s) => s.removeTable);
  const [label, setLabel] = useState("");
  const [type, setType] = useState<PointType>("TABLE");

  if (!hydrated)
    return (
      <div className="flex items-center justify-center py-14" role="status">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    );
  if (!profile) return <>{fallback}</>;

  if (tables.length === 0)
    return (
      <div className="flex flex-col items-center rounded-2xl border border-dashed py-14 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
          <LayoutGrid className="h-5 w-5 text-muted-foreground" />
        </span>
        <p className="mt-4 font-display text-base font-bold">No service points yet</p>
        <p className="mt-1 max-w-xs text-sm text-muted-foreground">
          Tables, counters and rooms are created during onboarding — each one
          gets its own QR code.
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
        <Button
          variant="outline"
          onClick={() => {
            if (!label.trim()) return toast.error("Give the point a label");
            addTable(label.trim(), type, type === "COUNTER" ? 0 : 4);
            setLabel("");
            toast.success(`${label.trim()} added — QR pending regeneration`);
          }}
        >
          <Plus className="h-4 w-4" /> Add
        </Button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {tables.map((t) => (
          <Card key={t.id}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <p className="font-display text-base font-bold">{t.label}</p>
                <Badge variant="muted">{t.type.toLowerCase()}</Badge>
              </div>
              <div className="mt-3 flex items-center justify-between text-sm">
                <span className="text-xs text-muted-foreground">
                  No active session
                </span>
                {t.seats > 0 && (
                  <span className="text-xs text-muted-foreground">{t.seats} seats</span>
                )}
              </div>
              <div className="mt-3 flex items-center gap-2">
                <Badge variant={t.token ? "success" : "muted"}>
                  {t.token ? "QR active" : "QR pending"}
                </Badge>
                <Button
                  variant="ghost"
                  size="icon"
                  className="ml-auto h-7 w-7"
                  onClick={() => {
                    removeTable(t.id);
                    toast.success(`${t.label} removed`);
                  }}
                  aria-label={`Remove ${t.label}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      <p className="mt-4 text-xs text-muted-foreground">
        Added or removed tables?{" "}
        <Link href="/merchant/qr" className="font-medium text-primary underline">
          Regenerate QR codes
        </Link>{" "}
        so every point has a working code.
      </p>
    </div>
  );
}
