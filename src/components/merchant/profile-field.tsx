"use client";

import { useAuthIdentity } from "@/lib/use-auth-identity";

/** Renders the signed-in merchant's field when available, else the sample fallback. */
export function ProfileField({
  field,
  fallback,
}: {
  field: "businessName" | "outletName" | "ownerName";
  fallback: string;
}) {
  const identity = useAuthIdentity();
  return <>{identity ? identity[field] : fallback}</>;
}
