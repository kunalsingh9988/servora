import type { Metadata } from "next";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { demo } from "@/server/demo";

export const metadata: Metadata = { title: "Select outlet" };

export default function SelectOutletPage() {
  const myOutlets = demo.outlets.filter(
    (o) => o.tenantId === demo.business.id,
  );
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle className="text-xl">Choose an outlet</CardTitle>
        <p className="text-sm text-muted-foreground">
          {demo.business.tradingName} · switching revalidates your access
        </p>
      </CardHeader>
      <CardContent className="space-y-3">
        {myOutlets.map((o) => (
          <Link key={o.id} href="/merchant/overview" className="block">
            <div className="flex items-center justify-between rounded-xl border p-4 transition-colors hover:border-primary hover:bg-secondary/50">
              <div>
                <p className="text-sm font-semibold">{o.name}</p>
                <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                  <MapPin className="h-3 w-3" /> {o.city} · {o.type}
                </p>
              </div>
              <Badge variant={o.status === "OPEN" ? "success" : "muted"}>
                {o.status.toLowerCase()}
              </Badge>
            </div>
          </Link>
        ))}
      </CardContent>
    </Card>
  );
}
