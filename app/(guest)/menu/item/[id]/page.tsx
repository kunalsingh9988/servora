import { notFound } from "next/navigation";
import { menuItem } from "@/server/demo";
import { ItemDetail } from "@/components/guest/item-detail";
import { WorkspaceItemLoader } from "@/components/guest/workspace-item-loader";

export default async function ItemPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  // Workspace dishes (wsi_*) live in the owner's browser-side workspace —
  // they resolve client-side instead of against the sample fixtures.
  if (id.startsWith("wsi_")) return <WorkspaceItemLoader id={id} />;
  const item = menuItem(id);
  if (!item || !item.available) notFound();
  return <ItemDetail item={item} />;
}
