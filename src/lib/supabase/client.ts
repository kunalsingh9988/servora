"use client";

import { createBrowserClient } from "@supabase/ssr";

/** Browser client — user-JWT scoped, RLS enforced. Used by staff surfaces. */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
