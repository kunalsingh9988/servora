import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { MenuTabs } from "@/components/merchant/menu-tabs";
import { ItemsTable } from "@/components/merchant/items-table";
import { ItemsManager, AddItemButton } from "@/components/merchant/menu-manager";
import { getTenantContext, getServerUser } from "@/server/tenant";
import { ProvisioningState } from "@/components/merchant/provisioning-state";
import { outletCategories, outletItems } from "@/server/merchant";
import { demo } from "@/server/demo";

export const metadata: Metadata = { title: "Menu items" };
export const dynamic = "force-dynamic";

export default async function ItemsPage() {
  const [ctx, user] = await Promise.all([getTenantContext(), getServerUser()]);

  if (ctx?.outlet) {
    const [categories, items] = await Promise.all([
      outletCategories(ctx.outlet.id),
      outletItems(ctx.outlet.id),
    ]);
    return (
      <>
        <PageHeader
          title="Menu"
          description="Live menu — changes reach guest phones the moment you save"
        >
          <AddItemButton outletId={ctx.outlet.id} categories={categories} />
        </PageHeader>
        <MenuTabs />
        <ItemsManager outletId={ctx.outlet.id} initialItems={items} categories={categories} />
      </>
    );
  }

  if (user) return <ProvisioningState />;

  return (
    <>
      <PageHeader
        title="Menu"
        description="Draft changes are never public until published — guests always see the last published version"
      >
        <Button>
          <Plus className="h-4 w-4" /> Add item
        </Button>
      </PageHeader>
      <MenuTabs />
      <ItemsTable
        items={demo.menuItems.filter((i) => i.outletId === demo.outlet.id)}
        categories={demo.categories}
      />
    </>
  );
}
