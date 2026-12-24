"use client";

import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";

/**
 * Shared client-side auth read. Without this, every page-level hook fired
 * its own network roundtrip on every navigation — the visible spinner flash
 * between tabs. The session user comes from local storage (instant); the
 * result is cached module-wide for the lifetime of the SPA session and
 * invalidated on any auth state change.
 */
let cached: Promise<User | null> | null = null;
let listening = false;

export function getClientUser(): Promise<User | null> {
  if (!cached) {
    const supabase = createClient();
    cached = supabase.auth
      .getSession()
      .then(({ data }) => data.session?.user ?? null);
    if (!listening) {
      listening = true;
      supabase.auth.onAuthStateChange(() => {
        cached = null;
      });
    }
  }
  return cached;
}

/** Force the next read to re-resolve (e.g. after metadata updates). */
export function invalidateClientUser() {
  cached = null;
}
