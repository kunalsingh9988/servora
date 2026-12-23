import type { Metadata } from "next";
import { cookies } from "next/headers";
import { UtensilsCrossed } from "lucide-react";
import { publishedMenu } from "@/server/demo";
import { menuForOutlet } from "@/server/guest";
import { createServiceClient } from "@/lib/supabase/service";
import { MenuBrowser } from "@/components/guest/menu-browser";

export const metadata: Metadata = { title: "Menu" };
export const dynamic = "force-dynamic";

/**
 * Guests with a table session cookie (set when their QR resolved) get the
 * restaurant's real live menu; everyone else browses the sample café.
 */
export default async function MenuPage() {
  const jar = await cookies();
  const pointId = jar.get("sv_point")?.value;

  if (pointId) {
    const supabase = createServiceClient();
    const { data: point } = await supabase
      .from("service_points")
      .select("outlet_id")
      .eq("id", pointId)
      .maybeSingle();
    if (point) {
      const sections = await menuForOutlet(point.outlet_id);
      if (sections.length === 0)
        return (
          <div className="flex flex-col items-center px-4 py-24 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
              <UtensilsCrossed className="h-5 w-5 text-muted-foreground" />
            </span>
            <p className="mt-4 font-display text-lg font-bold">Menu not published yet</p>
            <p className="mt-1 max-w-xs text-sm text-muted-foreground">
              This restaurant is still setting up its menu — please check back
              in a moment or ask staff.
            </p>
          </div>
        );
      return <MenuBrowser sections={sections} />;
    }
  }

  return <MenuBrowser sections={publishedMenu()} />;
}
