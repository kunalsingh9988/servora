import type { Metadata } from "next";
import { CheckoutView } from "@/components/guest/checkout-view";

export const metadata: Metadata = { title: "Checkout" };

export default function CheckoutPage() {
  return <CheckoutView />;
}
