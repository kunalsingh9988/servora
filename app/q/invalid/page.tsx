import Link from "next/link";
import { ShieldX, CircleAlert } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LogoMark } from "@/components/brand/logo";

export default async function InvalidQrPage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string }>;
}) {
  const { reason } = await searchParams;
  const revoked = reason === "revoked";
  return (
    <div className="flex min-h-dvh items-center justify-center bg-muted/40 p-4">
      <Card className="w-full max-w-sm">
        <CardContent className="flex flex-col items-center p-8 text-center">
          <LogoMark variant="light" className="h-12" />
          <span className="mt-6 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            {revoked ? <ShieldX className="h-6 w-6" /> : <CircleAlert className="h-6 w-6" />}
          </span>
          <h1 className="mt-4 font-display text-lg font-bold">
            {revoked ? "This QR code is no longer active" : "QR code not recognized"}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Please ask a staff member for help or a fresh code.
          </p>
          <Button variant="outline" className="mt-6" asChild>
            <Link href="/">About Servora</Link>
          </Button>
          <p className="mt-8 text-[11px] text-muted-foreground">Powered by Servora</p>
        </CardContent>
      </Card>
    </div>
  );
}
