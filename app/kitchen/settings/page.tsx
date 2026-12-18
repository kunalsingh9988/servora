import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export const metadata: Metadata = { title: "Kitchen settings" };

export default function KitchenSettingsPage() {
  return (
    <>
      <PageHeader title="Kitchen settings" />
      <Card className="max-w-xl">
        <CardHeader>
          <CardTitle className="text-base">Display & alerts</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {[
            { l: "New-ticket sound", d: "Plays only after a staff tap (browser rule)", on: false },
            { l: "Highlight tickets older than 15 min", d: "Amber border on ageing tickets", on: true },
            { l: "Show payment state on tickets", d: "Paid / pay-later chip per ticket", on: true },
            { l: "Auto-refresh on reconnect", d: "Full resync after network loss", on: true },
          ].map((s) => (
            <div key={s.l} className="flex items-center justify-between">
              <div>
                <Label>{s.l}</Label>
                <p className="text-xs text-muted-foreground">{s.d}</p>
              </div>
              <Switch defaultChecked={s.on} aria-label={s.l} />
            </div>
          ))}
        </CardContent>
      </Card>
    </>
  );
}
