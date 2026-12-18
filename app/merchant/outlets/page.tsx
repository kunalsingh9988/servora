import type { Metadata } from "next";
import { MapPin, Pencil, Plus } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { demo } from "@/server/demo";

export const metadata: Metadata = { title: "Outlets" };

export default function OutletsPage() {
  const mine = demo.outlets.filter((o) => o.tenantId === demo.business.id);
  return (
    <>
      <PageHeader
        title="Outlets"
        description="Your plan includes 1 outlet — upgrade for more"
      >
        <Button disabled title="Plan limit reached">
          <Plus className="h-4 w-4" /> Add outlet
        </Button>
      </PageHeader>
      <div className="grid gap-4 md:grid-cols-2">
        {mine.map((o) => (
          <Card key={o.id}>
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-display text-lg font-bold">{o.name}</h2>
                    <Badge variant={o.status === "OPEN" ? "success" : "warning"}>
                      {o.status.toLowerCase()}
                    </Badge>
                  </div>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5" />
                    {o.address}
                  </p>
                </div>
                <Button variant="ghost" size="icon" aria-label={`Edit ${o.name}`}>
                  <Pencil className="h-4 w-4" />
                </Button>
              </div>
              <dl className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Hours</dt>
                  <dd>
                    {o.hours.open}–{o.hours.close}
                    {o.hours.note && (
                      <span className="text-xs text-muted-foreground"> · {o.hours.note}</span>
                    )}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Service modes</dt>
                  <dd className="flex gap-1">
                    {o.serviceModes.map((m) => (
                      <Badge key={m} variant="muted">
                        {m.replaceAll("_", " ").toLowerCase()}
                      </Badge>
                    ))}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-muted-foreground">Accepting orders</dt>
                  <dd>
                    <Switch checked={o.acceptingOrders} aria-label="Accepting orders" />
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Phone</dt>
                  <dd className="tabular-nums">{o.phone}</dd>
                </div>
              </dl>
              <p className="mt-4 rounded-lg bg-muted/60 p-3 text-xs text-muted-foreground">
                Closing the outlet stops new orders; guests keep access to
                active orders and receipts.
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
}
