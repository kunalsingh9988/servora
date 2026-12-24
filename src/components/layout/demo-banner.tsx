"use client";

import Link from "next/link";
import { FlaskConical, X } from "lucide-react";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useMounted } from "@/lib/use-mounted";

/**
 * Persistent demo indicator — shown only while the visitor is actually
 * looking at synthetic fixtures. Hidden for signed-in merchants (their
 * workspace is real) and for guests holding a real table session.
 */
export function DemoBanner() {
  const mounted = useMounted();
  // real table session cookie — readable synchronously on mount, no flash
  const [hidden, setHidden] = useState(
    () => typeof document !== "undefined" && document.cookie.includes("sv_point="),
  );

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) setHidden(true);
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_e, session) => {
      if (session?.user) setHidden(true);
    });
    return () => subscription.unsubscribe();
  }, []);

  if (!mounted || hidden) return null;

  return (
    <div className="relative flex items-center justify-center gap-2 bg-ink px-10 py-1.5 text-center text-[11px] font-medium text-ink-foreground">
      <FlaskConical className="h-3 w-3 shrink-0 text-brand-lavender" aria-hidden />
      <span className="truncate">
        Demo preview — sample café data. Scan a real table QR or sign in to
        your workspace for live operations.
      </span>
      <Link
        href="/"
        aria-label="Exit demo"
        className="absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-white/10 hover:text-ink-foreground"
      >
        <X className="h-3.5 w-3.5" />
      </Link>
    </div>
  );
}
