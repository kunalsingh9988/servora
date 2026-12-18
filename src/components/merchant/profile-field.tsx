"use client";

import { useMerchantProfile, type MerchantProfile } from "./profile-store";
import { useProfileHydrated } from "./use-profile-hydrated";

/** Renders a profile field when the visitor created a demo workspace, else the fallback. */
export function ProfileField({
  field,
  fallback,
}: {
  field: keyof MerchantProfile;
  fallback: string;
}) {
  const profile = useMerchantProfile((s) => s.profile);
  const hydrated = useProfileHydrated();
  return <>{hydrated && profile ? profile[field] : fallback}</>;
}
