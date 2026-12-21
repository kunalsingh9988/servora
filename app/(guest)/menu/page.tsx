import type { Metadata } from "next";
import { publishedMenu } from "@/server/demo";
import { WorkspaceMenuLoader } from "@/components/guest/workspace-menu-loader";

export const metadata: Metadata = { title: "Menu" };

export default function MenuPage() {
  return <WorkspaceMenuLoader fixtureSections={publishedMenu()} />;
}
