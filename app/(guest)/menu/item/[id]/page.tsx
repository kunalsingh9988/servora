import { notFound } from "next/navigation";
import { menuItem } from "@/server/demo";
import { menuItemById } from "@/server/guest";
import { ItemDetail } from "@/components/guest/item-detail";

export const dynamic = "force-dynamic";

export default async function ItemPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  // UUID ids are real menu rows; fixture ids are human-readable slugs
  if (/^[0-9a-f-]{36}$/i.test(id)) {
    const real = await menuItemById(id);
    if (!real || !real.available) notFound();
    return <ItemDetail item={real} />;
  }
  const item = menuItem(id);
  if (!item || !item.available) notFound();
  return <ItemDetail item={item} />;
}
