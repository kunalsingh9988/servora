import Link from "next/link";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Signed in but the tenant isn't reachable yet — never show fixtures. */
export function ProvisioningState() {
  return (
    <div className="flex flex-col items-center gap-4 py-20 text-center">
      <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      <div>
        <p className="font-display text-lg font-bold">Setting up your workspace…</p>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          Your restaurant is being provisioned. If this persists beyond a few
          seconds, finish the setup wizard.
        </p>
      </div>
      <Button asChild variant="outline">
        <Link href="/merchant/onboarding">Open setup</Link>
      </Button>
    </div>
  );
}
