import { notFound } from "next/navigation";
import { menuItem } from "@/server/demo";
import { ItemDetail } from "@/components/guest/item-detail";

export default async function ItemPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const item = menuItem(id);
  if (!item || !item.available) notFound();
  return <ItemDetail item={item} />;
}
