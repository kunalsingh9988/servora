import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { demo } from "@/server/demo";
import { getTenantContext, getServerUser } from "@/server/tenant";
import { ProvisioningState } from "@/components/merchant/provisioning-state";
import { RealSettings } from "@/components/merchant/real-settings";

export const metadata: Metadata = { title: "Settings" };
export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const [ctx, user] = await Promise.all([getTenantContext(), getServerUser()]);

  if (ctx?.outlet) {
    return (
      <>
        <PageHeader title="Settings" description="Changes save straight to your live workspace" />
        <RealSettings
          tenantId={ctx.tenantId}
          outletId={ctx.outlet.id}
          tradingName={ctx.tenantName}
          city={ctx.outlet.city ?? ""}
          outletName={ctx.outlet.name}
        />
      </>
    );
  }

  if (user) return <ProvisioningState />;

  return <DemoSettings />;
}

function DemoSettings() {
  const b = demo.business;
  const o = demo.outlet;
  return (
    <>
      <PageHeader
        title="Settings"
        description="Business details are validated server-side; sensitive changes are audited"
      />
      <div className="grid max-w-3xl gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Business</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="legal">Legal name</Label>
                <Input id="legal" defaultValue={b.legalName} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="trading">Trading name</Label>
                <Input id="trading" defaultValue={b.tradingName} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="tz">Timezone</Label>
                <Input id="tz" defaultValue={b.timezone} readOnly />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cur">Currency</Label>
                <Input id="cur" defaultValue={b.currency} readOnly />
              </div>
            </div>
            <Button size="sm">Save business</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Outlet — {o.name}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="addr">Address</Label>
              <Input id="addr" defaultValue={o.address} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="open">Opens</Label>
                <Input id="open" type="time" defaultValue={o.hours.open} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="close">Closes</Label>
                <Input id="close" type="time" defaultValue={o.hours.close} />
              </div>
            </div>
            <Separator />
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Accepting orders</p>
                  <p className="text-xs text-muted-foreground">
                    Pause new orders without hiding the menu
                  </p>
                </div>
                <Switch defaultChecked={o.acceptingOrders} aria-label="Accepting orders" />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Require session PIN</p>
                  <p className="text-xs text-muted-foreground">
                    Guests need a staff-shared PIN to order — defends remote ordering
                  </p>
                </div>
                <Switch aria-label="Require session PIN" />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">5% GST on orders</p>
                  <p className="text-xs text-muted-foreground">
                    Confirm your tax model before launch
                  </p>
                </div>
                <Switch defaultChecked aria-label="Enable GST" />
              </div>
            </div>
            <Button size="sm">Save outlet</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Payments</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Pay at counter</p>
                <p className="text-xs text-muted-foreground">
                  Staff collect and mark cash/card at the table
                </p>
              </div>
              <Switch defaultChecked aria-label="Pay at counter" />
            </div>
            <div className="flex items-center justify-between opacity-60">
              <div>
                <p className="font-medium">Online payments (Razorpay)</p>
                <p className="text-xs text-muted-foreground">
                  Connects your own provider account — pending approval
                </p>
              </div>
              <Switch disabled aria-label="Online payments" />
            </div>
            <p className="rounded-lg bg-muted/60 p-3 text-xs text-muted-foreground">
              Servora never stores card or bank credentials — only a reference
              to your approved provider account.
            </p>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
