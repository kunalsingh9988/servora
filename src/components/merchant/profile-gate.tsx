"use client";

import { Loader2 } from "lucide-react";
import { useMerchantProfile } from "./profile-store";
import { useProfileHydrated } from "./use-profile-hydrated";

/**
 * Renders `empty` when the visitor has their own demo workspace — a fresh
 * restaurant has no orders, sales or requests yet. `children` (the sample
 * café fixtures) only render when browsing without a workspace.
 */
export function ProfileGate({
  children,
  empty,
}: {
  children: React.ReactNode;
  empty: React.ReactNode;
}) {
  const profile = useMerchantProfile((s) => s.profile);
  const hydrated = useProfileHydrated();
  if (!hydrated) {
    return (
      <div
        className="flex items-center justify-center py-14"
        role="status"
        aria-label="Loading workspace"
      >
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    );
  }
  return <>{profile ? empty : children}</>;
}
