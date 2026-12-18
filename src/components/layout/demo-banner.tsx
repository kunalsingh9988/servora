import { FlaskConical } from "lucide-react";

/**
 * Persistent demo indicator — this build renders synthetic fixtures only.
 * Prevents demo data being mistaken for live operations (PRODUCT_SPEC §13).
 */
export function DemoBanner() {
  return (
    <div className="flex items-center justify-center gap-2 bg-ink px-3 py-1.5 text-center text-[11px] font-medium text-ink-foreground">
      <FlaskConical className="h-3 w-3 text-brand-lavender" aria-hidden />
      Demo preview — sample data only. Ordering, payments and sign-in are disabled until the backend ships.
    </div>
  );
}
