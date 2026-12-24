"use client";

import { useEffect, useRef, useState } from "react";
import { formatINR } from "@/lib/money";

/**
 * Animated numeric text — tweens from 0 to the target with an ease-out
 * cubic curve whenever the target changes. `format` turns the current
 * value into display text (e.g. formatINR for paise).
 */
const formats = {
  inr: (n: number) => formatINR(Math.round(n)),
  int: (n: number) => String(Math.round(n)),
};

export function CountUp({
  value,
  format = "int",
  duration = 900,
  className,
}: {
  value: number;
  /** serializable format kind — functions can't cross the RSC boundary */
  format?: keyof typeof formats;
  duration?: number;
  className?: string;
}) {
  const fmt = formats[format];
  const [display, setDisplay] = useState(0);
  const fromRef = useRef(0);
  const rafRef = useRef(0);

  useEffect(() => {
    const from = fromRef.current;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = from + (value - from) * eased;
      setDisplay(current);
      if (t < 1) rafRef.current = requestAnimationFrame(tick);
      else fromRef.current = value;
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [value, duration]);

  return (
    <span className={className} suppressHydrationWarning>
      {fmt(display)}
    </span>
  );
}
