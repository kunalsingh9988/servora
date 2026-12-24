"use client";

import QRCode from "react-qr-code";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Printer, QrCode as QrIcon, RefreshCw } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { printSingleElement } from "@/lib/print-single";
import type { ServicePoint } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

type Point = ServicePoint & { qrToken: string | null };

const ORIGIN =
  typeof window === "undefined" ? "https://servora.in" : window.location.origin;

const newToken = () => `wsqr_${crypto.randomUUID().replace(/-/g, "").slice(0, 20)}`;

export function QrManager({
  initialPoints,
  outletName,
}: {
  initialPoints: Point[];
  outletName: string;
}) {
  const router = useRouter();
  const [points, setPoints] = useState(initialPoints);
  const [busy, setBusy] = useState(false);

  const missing = points.filter((p) => !p.qrToken);
  const withTokens = points.filter((p) => p.qrToken);

  async function generateMissing() {
    setBusy(true);
    const supabase = createClient();
    for (const p of missing) {
      const token = newToken();
      const { error } = await supabase
        .from("service_points")
        .update({ qr_token: token })
        .eq("id", p.id);
      if (error) {
        setBusy(false);
        return toast.error("Couldn't generate — try again");
      }
      setPoints((ps) => ps.map((x) => (x.id === p.id ? { ...x, qrToken: token } : x)));
    }
    setBusy(false);
    toast.success("QR codes generated");
    router.refresh();
  }

  async function rotate(id: string, label: string) {
    const supabase = createClient();
    const token = newToken();
    const { error } = await supabase.from("service_points").update({ qr_token: token }).eq("id", id);
    if (error) return toast.error("Couldn't rotate — try again");
    setPoints((ps) => ps.map((x) => (x.id === id ? { ...x, qrToken: token } : x)));
    toast.success(`${label} QR rotated — the old code is dead immediately`);
  }

  if (withTokens.length === 0 && missing.length === 0)
    return (
      <div className="flex flex-col items-center rounded-2xl border border-dashed py-14 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
          <QrIcon className="h-5 w-5 text-muted-foreground" />
        </span>
        <p className="mt-4 font-display text-base font-bold">No service points yet</p>
        <p className="mt-1 max-w-xs text-sm text-muted-foreground">
          Add tables first — each one gets its own QR code.
        </p>
      </div>
    );

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border bg-muted/40 p-4 text-sm text-muted-foreground">
        Guests who scan a code land straight on your live menu — ordering works
        from any phone, anywhere.
        {missing.length > 0 && (
          <Button variant="outline" size="sm" onClick={generateMissing} disabled={busy}>
            Generate {missing.length} missing
          </Button>
        )}
        <Button
          variant="outline"
          size="sm"
          className="ml-auto no-print"
          onClick={() => window.print()}
        >
          <Printer className="h-4 w-4" /> Print sheet
        </Button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {withTokens.map((t) => {
          const url = `${ORIGIN}/q/${t.qrToken}`;
          return (
            <Card key={t.id} id={`qr-card-${t.id}`}>
              <CardContent className="flex flex-col items-center p-5">
                <div className="rounded-xl bg-white p-3">
                  <QRCode
                    value={url}
                    size={140}
                    fgColor="#1b089b"
                    level="M"
                    aria-label={`QR code for ${t.label}`}
                  />
                </div>
                <p className="mt-3 font-display text-sm font-bold">{outletName}</p>
                <p className="text-sm font-semibold">{t.label}</p>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Scan to order · {t.type.toLowerCase()}
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <Badge variant="success" className="no-print">Active</Badge>
                  <Button
                    variant="outline"
                    size="sm"
                    className="no-print"
                    onClick={() => printSingleElement(`qr-card-${t.id}`)}
                    title={`Print only ${t.label}`}
                  >
                    <Printer className="h-3.5 w-3.5" /> Print
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="no-print"
                    onClick={() => rotate(t.id, t.label)}
                  >
                    <RefreshCw className="h-3.5 w-3.5" /> Rotate
                  </Button>
                </div>
                <p className="no-print mt-2 max-w-full truncate font-mono text-[10px] text-muted-foreground">
                  {t.qrToken}
                </p>
              </CardContent>
            </Card>
          );
        })}
        {missing.map((t) => (
          <Card key={t.id} className="border-dashed">
            <CardContent className="flex flex-col items-center p-5 text-center">
              <div className="flex h-[164px] w-[164px] items-center justify-center rounded-xl bg-muted/40">
                <QrIcon className="h-8 w-8 text-muted-foreground/40" />
              </div>
              <p className="mt-3 text-sm font-semibold">{t.label}</p>
              <p className="mt-1 text-[11px] text-muted-foreground">No QR yet</p>
              <Button
                variant="outline"
                size="sm"
                className="mt-3"
                onClick={generateMissing}
                disabled={busy}
              >
                Generate
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
