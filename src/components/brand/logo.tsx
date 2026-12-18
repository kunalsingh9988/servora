import { cn } from "@/lib/utils";

/**
 * Approved Servora artwork only — never retyped or regenerated.
 * Light lockup = indigo mark + black wordmark (for light surfaces).
 * Dark lockup  = lavender mark + near-white wordmark (for dark surfaces).
 * Marks = icon-only extraction from the approved vectors.
 */
export function Logo({
  variant = "light",
  className,
}: {
  variant?: "light" | "dark";
  className?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/brand/servora-${variant}.svg`}
      alt="Servora"
      className={cn("h-7 w-auto", className)}
    />
  );
}

export function LogoMark({
  variant = "light",
  className,
}: {
  variant?: "light" | "dark";
  className?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/brand/servora-${variant}-mark.svg`}
      alt=""
      aria-hidden
      className={cn("h-7 w-auto", className)}
    />
  );
}
