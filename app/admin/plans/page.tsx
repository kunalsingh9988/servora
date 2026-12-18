import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { demo } from "@/server/demo";

export const metadata: Metadata = { title: "Plans" };

export default function PlansPage() {
  return (
    <>
      <PageHeader
        title="Plan catalog"
        description="Feature switches and limits — enforced server-side. Prices stay unpublished until owner-approved."
      />
      <div className="grid gap-4 md:grid-cols-3">
        {demo.plans.map((p) => (
          <Card key={p.slug}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>{p.name}</CardTitle>
                <Badge variant={p.slug === "pilot" ? "secondary" : "muted"}>
                  {p.slug}
                </Badge>
              </div>
              <p className="font-display text-xl font-bold">
                {p.monthlyPaise === null ? "Unpriced" : `₹${p.monthlyPaise / 100}/mo`}
              </p>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Service points</span>
                <span>{p.includedPoints}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Outlets</span>
                <span>{p.includedOutlets}</span>
              </div>
              <ul className="space-y-1.5 border-t pt-3">
                {p.features.map((f) => (
                  <li key={f} className="text-muted-foreground">· {f}</li>
                ))}
              </ul>
              <Button variant="outline" size="sm" className="w-full">
                Edit limits
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
      <p className="mt-4 text-xs text-muted-foreground">
        No hardcoded public pricing — amounts go live only after owner approval
        (PRODUCT_SPEC §6.9).
      </p>
    </>
  );
}
