import { Skeleton } from "@/components/ui/skeleton";

/**
 * Instant navigation shell — prefetched by the router, so tab switches
 * paint immediately while the real page streams in. Mirrors the dashboard
 * rhythm: header line, KPI-ish row, content panel — all glass over aurora.
 */
export function OpsLoadingSkeleton() {
  return (
    <div aria-label="Loading" role="status">
      <div className="mb-6 space-y-2">
        <Skeleton className="h-7 w-64 rounded-lg bg-white/50" />
        <Skeleton className="h-4 w-96 max-w-full rounded-md bg-white/40" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-28 rounded-xl border border-white/70 bg-white/45 backdrop-blur-xl" />
        ))}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Skeleton className="h-72 rounded-xl border border-white/70 bg-white/45 backdrop-blur-xl lg:col-span-2" />
        <Skeleton className="h-72 rounded-xl border border-white/70 bg-white/45 backdrop-blur-xl" />
      </div>
    </div>
  );
}
