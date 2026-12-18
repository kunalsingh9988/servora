import type { Metadata } from "next";
import { CartView } from "@/components/guest/cart-view";

export const metadata: Metadata = { title: "Cart" };

export default function CartPage() {
  return <CartView />;
}
