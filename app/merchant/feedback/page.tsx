import type { Metadata } from "next";
import { Star } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { ProfileGate } from "@/components/merchant/profile-gate";
import { EmptyState } from "@/components/merchant/empty-state";
import { demo } from "@/server/demo";
import { timeAgo } from "@/lib/dates";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Feedback" };

function Stars({ n }: { n: number }) {
  return (
    <span className="flex gap-0.5" aria-label={`${n} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={cn(
            "h-4 w-4",
            i <= n ? "fill-warning text-warning" : "text-muted-foreground/30",
          )}
        />
      ))}
    </span>
  );
}

export default function FeedbackPage() {
  const fb = demo.feedback;
  const avg = (fb.reduce((s, f) => s + f.rating, 0) / fb.length).toFixed(1);
  return (
    <>
      <PageHeader
        title="Feedback"
        description="Private to your business — never displayed publicly by default"
      />
      <ProfileGate
        empty={
          <EmptyState
            icon={Star}
            title="No feedback yet"
            body="Guest ratings stay private to your business. Reviews will collect here after your first served orders."
          />
        }
      >
      <div className="mb-5 flex items-center gap-4 rounded-xl border bg-card p-4">
        <p className="font-display text-3xl font-extrabold">{avg}</p>
        <div>
          <Stars n={Math.round(Number(avg))} />
          <p className="mt-1 text-xs text-muted-foreground">
            {fb.length} reviews · this outlet only
          </p>
        </div>
      </div>
      <div className="space-y-3">
        {fb.map((f) => (
          <Card key={f.id}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <Stars n={f.rating} />
                <span className="text-xs text-muted-foreground">
                  {f.pointLabel}
                  {f.orderNumber ? ` · ${f.orderNumber}` : ""} ·{" "}
                  {timeAgo(f.createdAt)}
                </span>
              </div>
              <p className="mt-2 text-sm">{f.comment}</p>
            </CardContent>
          </Card>
        ))}
      </div>
      </ProfileGate>
    </>
  );
}
