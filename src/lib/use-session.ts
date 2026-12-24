"use client";

import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import { getClientUser } from "@/lib/auth-state";

/**
 * Lightweight auth state for chrome/marketing surfaces — undefined while
 * resolving (local storage read, fast), null when signed out, Session when
 * signed in. Security decisions belong to the server; this is display-only.
 */
export function useSession(): Session | null | undefined {
  const [session, setSession] = useState<Session | null | undefined>(undefined);

  useEffect(() => {
    const supabase = createClient();
    let cancelled = false;
    // shared cache — instant on every surface after the first resolution
    getClientUser().then((user) => {
      if (cancelled) return;
      if (user) {
        // the full session object is still needed here (metadata checks) —
        // but reading storage again is local, not a roundtrip
        supabase.auth.getSession().then(({ data }) => {
          if (!cancelled) setSession(data.session);
        });
      } else {
        setSession(null);
      }
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, s) => {
      if (!cancelled) setSession(s);
    });
    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, []);

  return session;
}
