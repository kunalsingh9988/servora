"use client";

import Link from "next/link";
import QRCode from "react-qr-code";
import { toast } from "sonner";
import { Loader2, Printer, QrCode, RefreshCw } from "lucide-react";
import { useMerchantProfile } from "@/components/merchant/profile-store";
import { useProfileHydrated } from "@/components/merchant/use-profile-hydrated";
import { useWorkspace } from "@/components/merchant/workspace-store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const ORIGIN =
  typeof window === "undefined" ? "https://servora.in" : window.location.origin;

export function WorkspaceQrGrid({ fallback }: { fallback: React.ReactNode }) {
  const hydrated = useProfileHydrated();
  const profile = useMerchantProfile((s) => s.profile);
  const tables = useWorkspace((s) => s.tables);
  const generateQrs = useWorkspace((s) => s.generateQrs);
  const rotateToken = useWorkspace((s) => s.rotateToken);

  if (!hydrated)
    return (
      <div className="flex items-center justify-center py-14" role="status">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    );
  if (!profile) return <>{fallback}</>;

  const withTokens = tables.filter((t) => t.token);

  if (withTokens.length === 0)
    return (
      <div className="flex flex-col items-center rounded-2xl border border-dashed py-14 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
          <QrCode className="h-5 w-5 text-muted-foreground" />
        </span>
        <p className="mt-4 font-display text-base font-bold">No QR codes yet</p>
        <p className="mt-1 max-w-xs text-sm text-muted-foreground">
          QR codes are generated at the end of onboarding — once your tables and
          menu are in place.
        </p>
        {tables.length > 0 ? (
          <Button
            className="mt-5"
            onClick={() => {
              generateQrs();
              toast.success("QR codes generated");
            }}
          >
            <QrCode className="h-4 w-4" /> Generate now
          </Button>
        ) : (
          <Button className="mt-5" variant="outline" asChild>
            <Link href="/merchant/onboarding">Open setup wizard</Link>
          </Button>
        )}
      </div>
    );

  const missing = tables.filter((t) => !t.token);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border bg-muted/40 p-4 text-sm text-muted-foreground">
        Scan any code on this device to walk through your own guest experience.
        Rotating a code invalidates the old one immediately.
        {missing.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              generateQrs();
              toast.success(`QR codes created for ${missing.length} new point${missing.length > 1 ? "s" : ""}`);
            }}
          >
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
          const url = `${ORIGIN}/q/${t.token}`;
          return (
            <Card key={t.id}>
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
                <p className="mt-3 font-display text-sm font-bold">
                  {profile.businessName}
                </p>
                <p className="text-sm font-semibold">{t.label}</p>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Scan to order · {t.type.toLowerCase()}
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <Badge variant="success">Active</Badge>
                  <Button
                    variant="outline"
                    size="sm"
                    className="no-print"
                    onClick={() => {
                      rotateToken(t.id);
                      toast.success(`${t.label} QR rotated — old code revoked`);
                    }}
                  >
                    <RefreshCw className="h-3.5 w-3.5" /> Rotate
                  </Button>
                </div>
                <p className="mt-2 max-w-full truncate font-mono text-[10px] text-muted-foreground">
                  {t.token}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
