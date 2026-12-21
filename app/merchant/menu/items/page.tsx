import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { MenuTabs } from "@/components/merchant/menu-tabs";
import { ItemsTable } from "@/components/merchant/items-table";
import { WorkspaceItemsTable, WorkspaceAddItem } from "@/components/merchant/workspace-menu";
import { demo } from "@/server/demo";

export const metadata: Metadata = { title: "Menu items" };

export default function ItemsPage() {
  return (
    <>
      <PageHeader
        title="Menu"
        description="Draft changes are never public until published — guests always see the last published version"
      >
        <WorkspaceAddItem
          fallback={
            <Button>
              <Plus className="h-4 w-4" /> Add item
            </Button>
          }
        />
      </PageHeader>
      <MenuTabs />
      <WorkspaceItemsTable
        fallback={
          <ItemsTable
            items={demo.menuItems.filter((i) => i.outletId === demo.outlet.id)}
            categories={demo.categories}
          />
        }
      />
    </>
  );
}
