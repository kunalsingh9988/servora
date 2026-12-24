"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export interface AuthIdentity {
  businessName: string;
  outletName: string;
  ownerName: string;
  email: string;
}

/**
 * The signed-in user's identity for shell chrome — undefined while loading
 * (render nothing rather than the sample fallback), null when logged out
 * (surfaces stay in labelled demo mode), object when signed in.
 */
export function useAuthIdentity(): AuthIdentity | null | undefined {
  const [identity, setIdentity] = useState<AuthIdentity | null | undefined>(undefined);

  useEffect(() => {
    const supabase = createClient();
    let cancelled = false;

    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (cancelled) return;
      if (!user) {
        setIdentity(null);
        return;
      }

      const meta = user.user_metadata as { owner_name?: string; business_name?: string };
      const { data: membership } = await supabase
        .from("tenant_members")
        .select("tenant_id, full_name, tenants(trading_name)")
        .eq("user_id", user.id)
        .limit(1)
        .maybeSingle();
      if (cancelled) return;

      const tenants = membership?.tenants as unknown as { trading_name: string } | null;
      let outletName = "Main outlet";
      if (membership) {
        const { data: outlet } = await supabase
          .from("outlets")
          .select("name")
          .eq("tenant_id", (membership as unknown as { tenant_id: string }).tenant_id)
          .order("created_at")
          .limit(1)
          .maybeSingle();
        if (outlet) outletName = outlet.name;
      }
      if (cancelled) return;
      setIdentity({
        businessName: tenants?.trading_name ?? meta.business_name ?? "Your restaurant",
        outletName,
        ownerName: membership?.full_name ?? meta.owner_name ?? user.email?.split("@")[0] ?? "Owner",
        email: user.email ?? "",
      });
    }

    load();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => load());
    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, []);

  return identity;
}
