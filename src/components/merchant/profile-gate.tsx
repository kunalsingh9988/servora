"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { getClientUser } from "@/lib/auth-state";

/**
 * Renders `empty` when the visitor is a signed-in merchant — a fresh
 * restaurant has no orders, sales or requests yet. `children` (the sample
 * café fixtures) only render when browsing signed-out.
 */
export function ProfileGate({
  children,
  empty,
}: {
  children: React.ReactNode;
  empty: React.ReactNode;
}) {
  const [signedIn, setSignedIn] = useState<boolean | null>(null);

  useEffect(() => {
    const supabase = createClient();
    let cancelled = false;
    getClientUser().then((user) => {
      if (!cancelled) setSignedIn(Boolean(user));
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_e, session) => {
      if (!cancelled) setSignedIn(Boolean(session?.user));
    });
    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, []);

  if (signedIn === null) {
    return (
      <div
        className="flex items-center justify-center py-14"
        role="status"
        aria-label="Loading workspace"
      >
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    );
  }
  return <>{signedIn ? empty : children}</>;
}
