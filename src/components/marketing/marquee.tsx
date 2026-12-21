import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Infinite horizontal marquee — duplicates content and translates -50%.
 * Pauses on hover, honors prefers-reduced-motion via CSS in globals.
 */
export function Marquee({
  children,
  className,
  trackClassName,
  duration = 36,
  reverse = false,
  pauseOnHover = true,
}: {
  children: ReactNode;
  className?: string;
  trackClassName?: string;
  /** seconds for one loop */
  duration?: number;
  reverse?: boolean;
  pauseOnHover?: boolean;
}) {
  return (
    <div className={cn("min-w-0 max-w-full overflow-hidden [contain:inline-size]", className)}>
      <div
        className={cn(
          "flex w-max animate-marquee items-center",
          pauseOnHover && "hover:[animation-play-state:paused]",
          trackClassName,
        )}
        style={{
          animationDuration: `${duration}s`,
          animationDirection: reverse ? "reverse" : undefined,
        } as CSSProperties}
      >
        <div className="flex shrink-0 items-center">{children}</div>
        <div className="flex shrink-0 items-center" aria-hidden>
          {children}
        </div>
      </div>
    </div>
  );
}
