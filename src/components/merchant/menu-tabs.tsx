"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export function MenuTabs() {
  const pathname = usePathname();
  const tabs = [
    { href: "/merchant/menu/items", label: "Items" },
    { href: "/merchant/menu/categories", label: "Categories" },
  ];
  return (
    <div className="mb-5 inline-flex rounded-lg bg-muted p-1">
      {tabs.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          aria-current={pathname === t.href ? "page" : undefined}
          className={cn(
            "rounded-md px-4 py-1.5 text-sm font-medium transition-colors",
            pathname === t.href
              ? "bg-card text-foreground shadow-sm"
              : "text-muted-foreground",
          )}
        >
          {t.label}
        </Link>
      ))}
    </div>
  );
}
