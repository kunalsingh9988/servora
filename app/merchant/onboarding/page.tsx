import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { CheckCircle2, Circle } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { ProfileField } from "@/components/merchant/profile-field";
import { OnboardingGate } from "@/components/merchant/onboarding-gate";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Launch checklist" };

const steps: { done: boolean; label: ReactNode; href: string }[] = [
  { done: true, label: "Business details verified", href: "/merchant/settings" },
  {
    done: true,
    label: (
      <>
        Outlet created — <ProfileField field="businessName" fallback="Brew &amp; Bloom Café" />,{" "}
        <ProfileField field="outletName" fallback="Supela" />
      </>
    ),
    href: "/merchant/outlets",
  },
  { done: true, label: "Menu published (16 items, 5 categories)", href: "/merchant/menu" },
  { done: true, label: "Service points created (8 tables + counter)", href: "/merchant/service-points" },
  { done: true, label: "QR codes generated & printed", href: "/merchant/qr" },
  { done: true, label: "Staff invited (manager, kitchen, waiter)", href: "/merchant/staff" },
  { done: false, label: "Test order placed & completed end-to-end", href: "/merchant/orders" },
  { done: false, label: "Payment method approved (pay-at-counter active)", href: "/merchant/payments" },
  { done: false, label: "Tax model confirmed", href: "/merchant/settings" },
  { done: false, label: "Go-live review with Servora", href: "/contact" },
];

function SampleChecklist() {
  const done = steps.filter((s) => s.done).length;
  const pct = Math.round((done / steps.length) * 100);
  return (
    <Card className="max-w-2xl">
      <CardContent className="p-5">
        <div className="flex items-center justify-between text-sm">
          <p className="font-semibold">
            {done} of {steps.length} complete
          </p>
          <p className="text-muted-foreground">{pct}%</p>
        </div>
        <Progress value={pct} className="mt-2" />
        <ul className="mt-5 space-y-1">
          {steps.map((s, i) => (
            <li key={i}>
              <Link
                href={s.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-2 py-2.5 text-sm transition-colors hover:bg-accent",
                  s.done ? "text-muted-foreground" : "font-medium",
                )}
              >
                {s.done ? (
                  <CheckCircle2 className="h-5 w-5 text-success" />
                ) : (
                  <Circle className="h-5 w-5 text-muted-foreground/40" />
                )}
                {s.label}
              </Link>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

export default function OnboardingPage() {
  return (
    <>
      <PageHeader
        title="Launch checklist"
        description={
          <>
            Everything required before{" "}
            <ProfileField field="businessName" fallback="this outlet" /> takes
            real orders
          </>
        }
      />
      <OnboardingGate fallback={<SampleChecklist />} />
    </>
  );
}
