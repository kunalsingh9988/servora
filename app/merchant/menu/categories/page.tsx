import type { Metadata } from "next";
import { GripVertical, Plus } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MenuTabs } from "@/components/merchant/menu-tabs";
import { CategoriesManager } from "@/components/merchant/menu-manager";
import { getTenantContext, getServerUser } from "@/server/tenant";
import { ProvisioningState } from "@/components/merchant/provisioning-state";
import { outletCategories, outletItems } from "@/server/merchant";
import { demo } from "@/server/demo";

export const metadata: Metadata = { title: "Menu categories" };
export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  const [ctx, user] = await Promise.all([getTenantContext(), getServerUser()]);

  if (ctx?.outlet) {
    const [categories, items] = await Promise.all([
      outletCategories(ctx.outlet.id),
      outletItems(ctx.outlet.id),
    ]);
    const counts: Record<string, number> = {};
    for (const i of items) counts[i.categoryId] = (counts[i.categoryId] ?? 0) + 1;
    return (
      <>
        <PageHeader title="Menu" description="Categories order the guest menu" />
        <MenuTabs />
        <CategoriesManager outletId={ctx.outlet.id} initialCategories={categories} itemCounts={counts} />
      </>
    );
  }

  const cats = [...demo.categories].sort((a, b) => a.sortOrder - b.sortOrder);
  if (user) return <ProvisioningState />;

  return (
    <>
      <PageHeader title="Menu" description="Categories order the guest menu">
        <Button>
          <Plus className="h-4 w-4" /> Add category
        </Button>
      </PageHeader>
      <MenuTabs />
      <div className="max-w-2xl space-y-2">
        {cats.map((c) => (
          <div
            key={c.id}
            className="flex items-center gap-3 rounded-xl border bg-card p-4"
          >
            <GripVertical className="h-4 w-4 text-muted-foreground/50" />
            <div className="flex-1">
              <p className="text-sm font-semibold">{c.name}</p>
              {c.nameHi && (
                <p className="text-xs text-muted-foreground">{c.nameHi}</p>
              )}
            </div>
            <span className="text-xs text-muted-foreground">
              {demo.menuItems.filter((i) => i.categoryId === c.id).length} items
            </span>
            <Badge variant={c.published ? "success" : "muted"}>
              {c.published ? "Published" : "Draft"}
            </Badge>
          </div>
        ))}
      </div>
    </>
  );
}
