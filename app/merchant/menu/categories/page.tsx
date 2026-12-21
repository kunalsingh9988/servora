import type { Metadata } from "next";
import { GripVertical, Plus } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MenuTabs } from "@/components/merchant/menu-tabs";
import { WorkspaceCategories } from "@/components/merchant/workspace-menu";
import { demo } from "@/server/demo";

export const metadata: Metadata = { title: "Menu categories" };

export default function CategoriesPage() {
  const cats = [...demo.categories].sort((a, b) => a.sortOrder - b.sortOrder);
  return (
    <>
      <PageHeader title="Menu" description="Categories order the guest menu">
        <Button>
          <Plus className="h-4 w-4" /> Add category
        </Button>
      </PageHeader>
      <MenuTabs />
      <WorkspaceCategories
        fallback={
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
        }
      />
    </>
  );
}
