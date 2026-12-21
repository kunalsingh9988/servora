"use client";

import Link from "next/link";
import { Loader2 } from "lucide-react";
import { useMerchantProfile } from "@/components/merchant/profile-store";
import { useProfileHydrated } from "@/components/merchant/use-profile-hydrated";
import { useLiveOrders, wsOrderToOrder } from "@/components/merchant/workspace-store";
import { OrdersTable } from "@/components/merchant/orders-table";

/**
 * Workspace owners see their real orders (placed through their own QR codes);
 * visitors browsing the sample workspace keep the fixture table.
 */
export function LiveOrdersGate({
  fallback,
  empty,
}: {
  fallback: React.ReactNode;
  empty: React.ReactNode;
}) {
  const hydrated = useProfileHydrated();
  const profile = useMerchantProfile((s) => s.profile);
  const orders = useLiveOrders((s) => s.orders);

  if (!hydrated)
    return (
      <div className="flex items-center justify-center py-14" role="status">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    );
  if (!profile) return <>{fallback}</>;
  if (orders.length === 0)
    return (
      <>
        {empty}
        <p className="mt-4 text-center text-xs text-muted-foreground">
          Scan a table QR code from{" "}
          <Link href="/merchant/qr" className="font-medium text-primary underline">
            your QR sheet
          </Link>{" "}
          and place an order — it appears here instantly.
        </p>
      </>
    );

  return <OrdersTable orders={orders.map(wsOrderToOrder)} />;
}
