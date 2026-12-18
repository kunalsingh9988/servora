import { cn } from "@/lib/utils";
import type { DietaryFlag } from "@/lib/types";

/** Indian dietary marker: bordered square with filled circle. */
export function DietDot({ flag, className }: { flag: DietaryFlag; className?: string }) {
  const color =
    flag === "VEG"
      ? "border-veg text-veg"
      : flag === "EGG"
        ? "border-warning text-warning"
        : "border-nonveg text-nonveg";
  const label =
    flag === "VEG" ? "Vegetarian" : flag === "EGG" ? "Contains egg" : "Non-vegetarian";
  return (
    <span
      role="img"
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex h-4 w-4 items-center justify-center rounded-[3px] border-[1.5px]",
        color,
        className,
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
    </span>
  );
}
