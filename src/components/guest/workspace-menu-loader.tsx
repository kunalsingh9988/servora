"use client";

import { useMounted } from "@/lib/use-mounted";
import { UtensilsCrossed } from "lucide-react";
import type { MenuCategory, MenuItem } from "@/lib/types";
import { useGuestSession, useWorkspace, wsCategories, wsMenuItems } from "@/components/merchant/workspace-store";
import { useMerchantProfile } from "@/components/merchant/profile-store";
import { MenuBrowser } from "./menu-browser";

type Sections = { category: MenuCategory; items: MenuItem[] }[];

/**
 * Decides whose menu the guest sees: scanning a workspace QR (wsqr_* token)
 * serves the owner's real menu; anything else shows the sample café fixtures.
 */
export function WorkspaceMenuLoader({ fixtureSections }: { fixtureSections: Sections }) {
  const tableToken = useGuestSession((s) => s.tableToken);
  const categories = useWorkspace((s) => s.categories);
  const items = useWorkspace((s) => s.items);
  const profile = useMerchantProfile((s) => s.profile);
  const mounted = useMounted();

  // Precedence: workspace QR → owner with a configured menu → fixtures.
  // An explicit sample-café QR scan (svqr_) always shows the demo.
  const hasMenu = items.some((i) => i.published) && categories.length > 0;
  const isWorkspace =
    mounted &&
    !tableToken?.startsWith("svqr") &&
    (tableToken?.startsWith("wsqr_") || (profile != null && hasMenu));

  if (isWorkspace) {
    const wsItems = wsMenuItems(items.filter((i) => i.published));
    const sections: Sections = wsCategories(categories)
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((category) => ({
        category,
        items: wsItems.filter((i) => i.categoryId === category.id),
      }))
      .filter((s) => s.items.length > 0);

    if (sections.length === 0)
      return (
        <div className="flex flex-col items-center px-4 py-24 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
            <UtensilsCrossed className="h-5 w-5 text-muted-foreground" />
          </span>
          <p className="mt-4 font-display text-lg font-bold">Menu not published yet</p>
          <p className="mt-1 max-w-xs text-sm text-muted-foreground">
            This restaurant is still setting up its menu — please check back in
            a moment or ask staff.
          </p>
        </div>
      );
    return <MenuBrowser key="ws" sections={sections} />;
  }

  return <MenuBrowser sections={fixtureSections} />;
}
