"use client";

import { useMounted } from "@/lib/use-mounted";
import Link from "next/link";
import { UtensilsCrossed } from "lucide-react";
import { useWorkspace, wsMenuItems } from "@/components/merchant/workspace-store";
import { ItemDetail } from "./item-detail";
import { Button } from "@/components/ui/button";

/** Loads a workspace dish (wsi_*) from the owner's menu for the item page. */
export function WorkspaceItemLoader({ id }: { id: string }) {
  const items = useWorkspace((s) => s.items);
  const mounted = useMounted();

  if (!mounted)
    return (
      <div className="p-4">
        <div className="h-40 animate-pulse rounded-2xl bg-accent" />
        <div className="mt-4 h-6 w-48 animate-pulse rounded bg-muted" />
      </div>
    );

  const item = wsMenuItems(items).find((i) => i.id === id && i.published);

  if (!item)
    return (
      <div className="flex flex-col items-center px-4 py-24 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
          <UtensilsCrossed className="h-5 w-5 text-muted-foreground" />
        </span>
        <p className="mt-4 font-display text-lg font-bold">Dish not found</p>
        <p className="mt-1 text-sm text-muted-foreground">
          It may have been removed from the menu.
        </p>
        <Button className="mt-6" asChild>
          <Link href="/menu">Back to menu</Link>
        </Button>
      </div>
    );

  return <ItemDetail item={item} />;
}
