"use client";

import { useState } from "react";
import { BellRing, Check, Droplets, Hand, ReceiptText } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { timeAgo } from "@/lib/dates";
import type { ServiceRequest, ServiceRequestStatus } from "@/lib/types";
import { RequestStatusBadge } from "@/components/ops/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const icons = {
  WAITER: Hand,
  BILL: ReceiptText,
  WATER: Droplets,
  ASSISTANCE: BellRing,
};

const NEXT: Partial<Record<ServiceRequestStatus, { label: string; to: ServiceRequestStatus }>> = {
  OPEN: { label: "Acknowledge", to: "ACKNOWLEDGED" },
  ACKNOWLEDGED: { label: "Start", to: "IN_PROGRESS" },
  IN_PROGRESS: { label: "Complete", to: "COMPLETED" },
};

export function RequestsBoard({ requests }: { requests: ServiceRequest[] }) {
  const [state, setState] = useState(requests);
  const active = state.filter((r) => !["COMPLETED", "CANCELLED"].includes(r.status));
  const done = state.filter((r) => ["COMPLETED", "CANCELLED"].includes(r.status));

  return (
    <div className="space-y-8">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {active.length === 0 && (
          <p className="col-span-full rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
            No open requests.
          </p>
        )}
        {active.map((r) => {
          const Icon = icons[r.type];
          const next = NEXT[r.status];
          return (
            <Card key={r.id} className={cn(r.status === "OPEN" && "border-warning")}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Icon className="h-5 w-5 text-primary dark:text-brand-lavender" />
                    <span className="font-display text-base font-bold capitalize">
                      {r.type.toLowerCase()}
                    </span>
                  </span>
                  <RequestStatusBadge status={r.status} />
                </div>
                <p className="mt-1 text-sm font-medium">{r.pointLabel}</p>
                <p className="text-xs text-muted-foreground">
                  {timeAgo(r.createdAt)}
                  {r.assignee ? ` · ${r.assignee}` : ""}
                </p>
                {next && (
                  <Button
                    size="sm"
                    className="mt-3 w-full"
                    variant={r.status === "OPEN" ? "default" : "secondary"}
                    onClick={() => {
                      setState((s) =>
                        s.map((x) =>
                          x.id === r.id
                            ? { ...x, status: next.to, assignee: "Sanya Gupta" }
                            : x,
                        ),
                      );
                      toast.success(`${r.pointLabel} ${r.type.toLowerCase()} → ${next.label.toLowerCase()} (demo)`);
                    }}
                  >
                    <Check className="h-4 w-4" /> {next.label}
                  </Button>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
      {done.length > 0 && (
        <section>
          <h2 className="mb-2 text-sm font-semibold text-muted-foreground">
            Completed today
          </h2>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {done.map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between rounded-lg border bg-card p-3 opacity-70"
              >
                <span className="text-sm capitalize">
                  {r.type.toLowerCase()} · {r.pointLabel}
                </span>
                <RequestStatusBadge status={r.status} />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
