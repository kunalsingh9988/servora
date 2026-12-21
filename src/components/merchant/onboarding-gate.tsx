"use client";

import { useMerchantProfile } from "@/components/merchant/profile-store";
import { useProfileHydrated } from "@/components/merchant/use-profile-hydrated";
import { OnboardingWizard } from "@/components/merchant/onboarding-wizard";

/**
 * Visitors browsing the sample workspace see Brew & Bloom's static checklist;
 * owners who created their own workspace get the real setup wizard instead.
 */
export function OnboardingGate({ fallback }: { fallback: React.ReactNode }) {
  const hydrated = useProfileHydrated();
  const profile = useMerchantProfile((s) => s.profile);
  if (!hydrated) return null;
  if (!profile) return <>{fallback}</>;
  return <OnboardingWizard />;
}
