"use client";

import { useState } from "react";
import { BellRing, Droplets, Hand, ReceiptText } from "lucide-react";
import { toast } from "sonner";
import { useLang, type DictKey } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { RequestStatusBadge } from "@/components/ops/status-badge";
import { Card, CardContent } from "@/components/ui/card";
import { demo } from "@/server/demo";

const types = [
  { type: "WAITER" as const, key: "help.waiter" as DictKey, icon: Hand },
  { type: "BILL" as const, key: "help.bill" as DictKey, icon: ReceiptText },
  { type: "WATER" as const, key: "help.water" as DictKey, icon: Droplets },
  { type: "ASSISTANCE" as const, key: "help.assistance" as DictKey, icon: BellRing },
];

export function HelpView() {
  const { t } = useLang();
  const [cooldown, setCooldown] = useState(false);
  const [sent, setSent] = useState<string[]>([]);

  function send(type: string, label: string) {
    if (cooldown) {
      toast.error(t("help.cooldown"));
      return;
    }
    setSent((s) => [...s, type]);
    setCooldown(true);
    toast.success(`${label} — ${t("help.sent")}`);
    setTimeout(() => setCooldown(false), 30_000); // demo cooldown
  }

  const myRequests = demo.serviceRequests.filter((r) => r.pointLabel === "Table 5");

  return (
    <div className="p-4">
      <h1 className="font-display text-xl font-bold">{t("help.title")}</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Table 5 · requests go straight to your server
      </p>

      <div className="mt-5 grid grid-cols-2 gap-3">
        {types.map((ty) => (
          <button
            key={ty.type}
            onClick={() => send(ty.type, t(ty.key))}
            className={cn(
              "flex flex-col items-center gap-2.5 rounded-2xl border p-5 transition-colors",
              sent.includes(ty.type)
                ? "border-success bg-success/5"
                : "hover:border-primary hover:bg-brand-tint/50",
            )}
          >
            <ty.icon className="h-7 w-7 text-primary dark:text-brand-lavender" />
            <span className="text-sm font-semibold">{t(ty.key)}</span>
          </button>
        ))}
      </div>

      {cooldown && (
        <p className="mt-3 text-center text-xs text-muted-foreground" role="status">
          {t("help.cooldown")}
        </p>
      )}

      <h2 className="mt-8 font-display text-sm font-bold">Your requests</h2>
      <div className="mt-2 space-y-2">
        {myRequests.map((r) => (
          <Card key={r.id}>
            <CardContent className="flex items-center justify-between p-3.5">
              <div>
                <p className="text-sm font-medium capitalize">
                  {r.type.toLowerCase()}
                </p>
                {r.assignee && (
                  <p className="text-xs text-muted-foreground">→ {r.assignee}</p>
                )}
              </div>
              <RequestStatusBadge status={r.status} />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
