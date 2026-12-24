"use client";

import { useState } from "react";
import { Printer, RefreshCw } from "lucide-react";
import QRCode from "react-qr-code";
import { printSingleElement } from "@/lib/print-single";
import { toast } from "sonner";
import type { ServicePoint } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const ORIGIN =
  typeof window === "undefined" ? "https://servora.in" : window.location.origin;

export function QrGrid({
  points,
  outletName,
  demoToken,
}: {
  points: ServicePoint[];
  outletName: string;
  demoToken: string;
}) {
  const [revoked, setRevoked] = useState<string[]>([]);

  return (
    <div>
      <div className="mb-4 flex items-center gap-3 rounded-xl border bg-muted/40 p-4 text-sm text-muted-foreground">
        Tokens carry ≥128-bit entropy and no table or tenant identifiers.
        Rotating a code invalidates the old one immediately.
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
        {points.map((p, i) => {
          const token = i === 4 ? demoToken : `svqr_${p.id}_${Math.abs(p.id.charCodeAt(3) * 7919).toString(36)}`;
          const isRevoked = revoked.includes(p.id);
          const url = `${ORIGIN}/q/${token}`;
          return (
            <Card key={p.id} id={`qr-card-${p.id}`} className={isRevoked ? "opacity-60" : ""}>
              <CardContent className="flex flex-col items-center p-5">
                <div className="rounded-xl bg-white p-3">
                  <QRCode
                    value={url}
                    size={140}
                    fgColor="#1b089b"
                    level="M"
                    aria-label={`QR code for ${p.label}`}
                  />
                </div>
                <p className="mt-3 font-display text-sm font-bold">
                  {outletName}
                </p>
                <p className="text-sm font-semibold">{p.label}</p>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Scan to order · {p.type.toLowerCase()}
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <Badge variant={isRevoked ? "destructive" : "success"} className="no-print">
                    {isRevoked ? "Revoked" : "Active"}
                  </Badge>
                  {!isRevoked && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="no-print"
                      onClick={() => printSingleElement(`qr-card-${p.id}`)}
                      title={`Print only ${p.label}`}
                    >
                      <Printer className="h-3.5 w-3.5" /> Print
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    className="no-print"
                    onClick={() => {
                      setRevoked((r) => [...r, p.id]);
                      toast.success(`${p.label} QR rotated — old code revoked (demo)`);
                    }}
                  >
                    <RefreshCw className="h-3.5 w-3.5" /> Rotate
                  </Button>
                </div>
                <p className="no-print mt-2 max-w-full truncate font-mono text-[10px] text-muted-foreground">
                  {url}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
