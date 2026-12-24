"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { getClientUser } from "@/lib/auth-state";

export type AuthIdentity = {
  businessName: string;
  outletName: string;
  ownerName: string;
  email: string;
};

// module-wide cache — survives in-app navigation, killed on auth change or
// an explicit "servora:identity-refresh" (e.g. after settings save)
let cache: { userId: string; identity: AuthIdentity } | null = null;
if (typeof window !== "undefined") {
  window.addEventListener("servora:identity-refresh", () => {
    cache = null;
  });
}

/**
 * The signed-in user's identity for shell chrome — undefined while loading
 * (render nothing rather than the sample fallback), null when logged out
 * (surfaces stay in labelled demo mode), object when signed in.
 * One embedded roundtrip (membership → tenant → outlets) instead of the
 * old sequential waterfall.
 */
export function useAuthIdentity(): AuthIdentity | null | undefined {
  const [identity, setIdentity] = useState<AuthIdentity | null | undefined>(cache?.identity);

  useEffect(() => {
    const supabase = createClient();
    let cancelled = false;

    async function load() {
      const user = await getClientUser();
      if (cancelled) return;
      if (!user) {
        setIdentity(null);
        return;
      }
      if (cache?.userId === user.id) {
        setIdentity(cache.identity);
        return;
      }

      const { data: membership } = await supabase
        .from("tenant_members")
        .select("tenant_id, full_name, tenants(trading_name, outlets(name, created_at))")
        .eq("user_id", user.id)
        .limit(1)
        .maybeSingle();
      if (cancelled) return;

      const tenants = membership?.tenants as unknown as {
        trading_name: string;
        outlets: { name: string; created_at: string }[] | null;
      } | null;
      const firstOutlet = [...(tenants?.outlets ?? [])].sort((a, b) =>
        a.created_at.localeCompare(b.created_at),
      )[0];
      const meta = user.user_metadata as {
        business_name?: string;
        owner_name?: string;
        full_name?: string;
      };

      const next: AuthIdentity = {
        businessName: tenants?.trading_name ?? meta.business_name ?? "My Restaurant",
        outletName: firstOutlet?.name ?? "Main outlet",
        ownerName:
          membership?.full_name ??
          meta.owner_name ??
          meta.full_name ??
          user.email?.split("@")[0] ??
          "Owner",
        email: user.email ?? "",
      };
      cache = { userId: user.id, identity: next };
      if (!cancelled) setIdentity(next);
    }

    void load();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_e, session) => {
      if (!session) {
        cache = null;
        if (!cancelled) setIdentity(null);
      }
    });
    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, []);

  return identity;
}
