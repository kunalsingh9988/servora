"use client";

import { useAuthIdentity } from "@/lib/use-auth-identity";

/**
 * The signed-in merchant's field when available; the sample fallback only
 * for anonymous demo browsing. While auth state resolves, renders nothing —
 * a signed-in user must never even flash the sample café's name.
 */
export function ProfileField({
  field,
  fallback,
}: {
  field: "businessName" | "outletName" | "ownerName";
  fallback: string;
}) {
  const identity = useAuthIdentity();
  if (identity === undefined) return null;
  return <>{identity ? identity[field] : fallback}</>;
}
