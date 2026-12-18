"use client";

import { useSyncExternalStore } from "react";
import { useMerchantProfile } from "./profile-store";

/**
 * True once the persisted profile has been read from localStorage.
 * Server snapshot is false, so first client render matches SSR output —
 * no hydration mismatch when profile values swap in afterwards.
 */
export function useProfileHydrated() {
  return useSyncExternalStore(
    (cb) => useMerchantProfile.persist.onFinishHydration(cb),
    () => useMerchantProfile.persist.hasHydrated(),
    () => false,
  );
}
