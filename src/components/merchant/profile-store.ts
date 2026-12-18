"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface MerchantProfile {
  ownerName: string;
  email: string;
  businessName: string;
  outletName: string;
  city: string;
  createdAt: string;
}

interface ProfileState {
  profile: MerchantProfile | null;
  setProfile: (p: MerchantProfile) => void;
  resetProfile: () => void;
}

/**
 * Client-side demo workspace profile — created on /demo and surfaced across
 * the merchant workspace. Persists to localStorage; the backend will replace
 * this with the real tenant onboarding flow.
 */
export const useMerchantProfile = create<ProfileState>()(
  persist(
    (set) => ({
      profile: null,
      setProfile: (profile) => set({ profile }),
      resetProfile: () => set({ profile: null }),
    }),
    { name: "servora-demo-merchant" },
  ),
);
