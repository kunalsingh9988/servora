import Link from "next/link";
import { FlaskConical, X } from "lucide-react";

/**
 * Persistent demo indicator — this build renders synthetic fixtures only.
 * Prevents demo data being mistaken for live operations (PRODUCT_SPEC §13).
 * Includes an exit so guests can always leave the demo.
 */
export function DemoBanner() {
  return (
    <div className="relative flex items-center justify-center gap-2 bg-ink px-10 py-1.5 text-center text-[11px] font-medium text-ink-foreground">
      <FlaskConical className="h-3 w-3 shrink-0 text-brand-lavender" aria-hidden />
      <span className="truncate">
        Demo preview — sample data only. Ordering, payments and sign-in are
        disabled until the backend ships.
      </span>
      <Link
        href="/"
        aria-label="Exit demo"
        className="absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-white/10 hover:text-ink-foreground"
      >
        <X className="h-3.5 w-3.5" />
      </Link>
    </div>
  );
}
