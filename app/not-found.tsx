import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/brand/logo";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 p-4 text-center">
      <Logo variant="light" className="h-8 dark:hidden" />
      <Logo variant="dark" className="hidden h-8 dark:block" />
      <h1 className="font-display text-2xl font-bold">Page not found</h1>
      <p className="max-w-sm text-sm text-muted-foreground">
        The link may have expired, or the page doesn&apos;t exist.
      </p>
      <Button asChild>
        <Link href="/">Back to Servora</Link>
      </Button>
    </div>
  );
}
