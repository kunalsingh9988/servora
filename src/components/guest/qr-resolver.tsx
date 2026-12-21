"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CircleAlert, Loader2, ShieldX, UtensilsCrossed } from "lucide-react";
import { resolveQrToken } from "@/server/demo";
import { useGuestSession, useWorkspace } from "@/components/merchant/workspace-store";
import { useMerchantProfile } from "@/components/merchant/profile-store";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { LogoMark } from "@/components/brand/logo";

/**
 * QR resolution is rate-limited server-side in production; a QR identifies
 * a service point but never authorizes ordering without an open session
 * (PRODUCT_SPEC §6.3).
 */
export function QrResolver({ token }: { token: string }) {
  const router = useRouter();
  const [state, setState] = useState<"checking" | ReturnType<typeof resolveQrToken>>("checking");

  useEffect(() => {
    const timer = setTimeout(() => {
      // Workspace QR codes (wsqr_*) belong to the owner's own restaurant —
      // resolve them against their tables instead of the sample fixtures.
      if (token.startsWith("wsqr_")) {
        const table = useWorkspace.getState().tables.find((t) => t.token === token);
        if (!table) {
          setState({ ok: false, reason: "REVOKED" });
          return;
        }
        const businessName =
          useMerchantProfile.getState().profile?.businessName ?? "Your restaurant";
        useGuestSession.getState().setTable(token, table.label);
        setState({ ok: true, outletName: businessName, pointLabel: table.label, sessionId: token });
        return;
      }
      const resolved = resolveQrToken(token);
      if (resolved.ok) {
        useGuestSession.getState().setTable(token, resolved.pointLabel);
      }
      setState(resolved);
    }, 700);
    return () => clearTimeout(timer);
  }, [token]);

  useEffect(() => {
    if (state !== "checking" && state.ok) {
      const t = setTimeout(() => router.replace("/menu"), 600);
      return () => clearTimeout(t);
    }
  }, [state, router]);

  return (
    <div className="flex min-h-dvh items-center justify-center bg-muted/40 p-4">
      <Card className="w-full max-w-sm">
        <CardContent className="flex flex-col items-center p-8 text-center">
          <LogoMark variant="light" className="h-12 dark:hidden" />
          <LogoMark variant="dark" className="hidden h-12 dark:block" />

          {state === "checking" && (
            <>
              <Loader2 className="mt-6 h-6 w-6 animate-spin text-primary dark:text-brand-lavender" />
              <p className="mt-3 text-sm text-muted-foreground">
                Finding your table…
              </p>
            </>
          )}

          {state !== "checking" && state.ok && (
            <>
              <span className="mt-6 flex h-12 w-12 items-center justify-center rounded-full bg-success/15 text-success">
                <UtensilsCrossed className="h-6 w-6" />
              </span>
              <h1 className="mt-4 font-display text-xl font-bold">
                {state.outletName}
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                {state.pointLabel} · opening the menu
              </p>
            </>
          )}

          {state !== "checking" && !state.ok && (
            <>
              <span className="mt-6 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                {state.reason === "REVOKED" ? (
                  <ShieldX className="h-6 w-6" />
                ) : (
                  <CircleAlert className="h-6 w-6" />
                )}
              </span>
              <h1 className="mt-4 font-display text-lg font-bold">
                {state.reason === "REVOKED"
                  ? "This QR code is no longer active"
                  : state.reason === "NO_SESSION"
                    ? "This table isn't open for ordering yet"
                    : "QR code not recognized"}
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                {state.reason === "NO_SESSION"
                  ? "Please ask a staff member to open your table — you can still browse the menu."
                  : "Please ask a staff member for help or a fresh code."}
              </p>
              <div className="mt-6 flex w-full flex-col gap-2">
                {state.reason === "NO_SESSION" && (
                  <Button asChild>
                    <Link href="/menu">Browse menu</Link>
                  </Button>
                )}
                <Button variant="outline" asChild>
                  <Link href="/">About Servora</Link>
                </Button>
              </div>
            </>
          )}

          <p className="mt-8 text-[11px] text-muted-foreground">
            Powered by Servora
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
