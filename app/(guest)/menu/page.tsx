import type { Metadata } from "next";
import { publishedMenu } from "@/server/demo";
import { MenuBrowser } from "@/components/guest/menu-browser";

export const metadata: Metadata = { title: "Menu" };

export default function MenuPage() {
  return <MenuBrowser sections={publishedMenu()} />;
}
