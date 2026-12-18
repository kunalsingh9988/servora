"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Activity,
  BarChart3,
  BellRing,
  Building2,
  ChefHat,
  CreditCard,
  Gem,
  History,
  LayoutDashboard,
  LayoutGrid,
  LifeBuoy,
  ListChecks,
  Menu as MenuIcon,
  Package,
  QrCode,
  Receipt,
  ReceiptText,
  ScrollText,
  Settings,
  Star,
  Store,
  Timer,
  Undo2,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { DemoBanner } from "@/components/layout/demo-banner";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useMerchantProfile } from "@/components/merchant/profile-store";
import { useProfileHydrated } from "@/components/merchant/use-profile-hydrated";

export type OpsArea = "merchant" | "kitchen" | "staff" | "admin";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const navConfig: Record<OpsArea, { title: string; role: string; items: NavItem[] }> = {
  merchant: {
    title: "Brew & Bloom Café",
    role: "Owner",
    items: [
      { href: "/merchant/overview", label: "Overview", icon: LayoutDashboard },
      { href: "/merchant/orders", label: "Orders", icon: ReceiptText },
      { href: "/merchant/menu", label: "Menu", icon: UtensilsCrossed },
      { href: "/merchant/outlets", label: "Outlets", icon: Store },
      { href: "/merchant/service-points", label: "Service points", icon: LayoutGrid },
      { href: "/merchant/qr", label: "QR codes", icon: QrCode },
      { href: "/merchant/sessions", label: "Sessions", icon: Timer },
      { href: "/merchant/payments", label: "Payments", icon: CreditCard },
      { href: "/merchant/refunds", label: "Refunds", icon: Undo2 },
      { href: "/merchant/requests", label: "Requests", icon: BellRing },
      { href: "/merchant/staff", label: "Staff", icon: Users },
      { href: "/merchant/reports", label: "Reports", icon: BarChart3 },
      { href: "/merchant/feedback", label: "Feedback", icon: Star },
      { href: "/merchant/onboarding", label: "Launch checklist", icon: ListChecks },
      { href: "/merchant/subscription", label: "Subscription", icon: Gem },
      { href: "/merchant/settings", label: "Settings", icon: Settings },
    ],
  },
  kitchen: {
    title: "Brew & Bloom Café",
    role: "Kitchen",
    items: [
      { href: "/kitchen", label: "Live tickets", icon: ChefHat },
      { href: "/kitchen/history", label: "History", icon: History },
      { href: "/kitchen/settings", label: "Settings", icon: Settings },
    ],
  },
  staff: {
    title: "Brew & Bloom Café",
    role: "Service staff",
    items: [
      { href: "/staff/tables", label: "Tables", icon: LayoutGrid },
      { href: "/staff/orders", label: "Orders", icon: ReceiptText },
      { href: "/staff/requests", label: "Requests", icon: BellRing },
      { href: "/staff/bills", label: "Bills", icon: Receipt },
    ],
  },
  admin: {
    title: "Servora Platform",
    role: "Platform admin",
    items: [
      { href: "/admin/overview", label: "Overview", icon: LayoutDashboard },
      { href: "/admin/businesses", label: "Businesses", icon: Building2 },
      { href: "/admin/plans", label: "Plans", icon: Package },
      { href: "/admin/subscriptions", label: "Subscriptions", icon: Gem },
      { href: "/admin/payments", label: "Payments", icon: CreditCard },
      { href: "/admin/support", label: "Support", icon: LifeBuoy },
      { href: "/admin/audit", label: "Audit log", icon: ScrollText },
      { href: "/admin/health", label: "Health", icon: Activity },
    ],
  },
};

function NavLinks({ area, onNavigate }: { area: OpsArea; onNavigate?: () => void }) {
  const pathname = usePathname();
  const { items } = navConfig[area];
  return (
    <nav className="flex flex-1 flex-col gap-0.5" aria-label="Section">
      {items.map((item) => {
        const active =
          item.href === `/${area}`
            ? pathname === item.href
            : pathname.startsWith(item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              active
                ? "bg-primary text-primary-foreground"
                : "text-ink-muted hover:bg-white/10 hover:text-ink-foreground",
            )}
          >
            <Icon className="h-4 w-4 shrink-0" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function OpsShell({
  area,
  children,
}: {
  area: OpsArea;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const profile = useMerchantProfile((s) => s.profile);
  const hydrated = useProfileHydrated();
  const cfg = navConfig[area];
  const business =
    area !== "admin" && hydrated && profile ? profile.businessName : cfg.title;
  const owner = hydrated && profile ? profile.ownerName : "Kunal Singh";
  const email =
    hydrated && profile ? profile.email : "kunal@brewbloom.example";
  const initials = owner
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const sidebar = (
    <div className="flex h-full flex-col bg-ink text-ink-foreground">
      <div className="border-b border-ink-border px-4 py-4">
        <Link href="/">
          <Logo variant="dark" className="h-7" />
        </Link>
        <p className="mt-2 text-xs font-semibold" suppressHydrationWarning>
          {business}
        </p>
        <p className="text-[11px] text-ink-muted">{cfg.role} · demo account</p>
      </div>
      <div className="flex-1 overflow-y-auto p-3">
        <NavLinks area={area} onNavigate={() => setOpen(false)} />
      </div>
      <div className="border-t border-ink-border p-3">
        <div className="flex items-center gap-2.5 rounded-lg px-2 py-1.5">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="bg-primary text-xs text-primary-foreground">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{owner}</p>
            <p className="truncate text-xs text-ink-muted">{email}</p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-dvh flex-col">
      <DemoBanner />
      <div className="flex flex-1">
        <aside className="sticky top-0 hidden h-[calc(100dvh-28px)] w-60 shrink-0 border-r border-ink-border lg:block">
          {sidebar}
        </aside>
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b bg-background/90 px-4 backdrop-blur lg:hidden">
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Open navigation">
                  <MenuIcon className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-72 border-ink-border p-0">
                <SheetTitle className="sr-only">Navigation</SheetTitle>
                {sidebar}
              </SheetContent>
            </Sheet>
            <Logo variant="light" className="h-6 dark:hidden" />
            <Logo variant="dark" className="hidden h-6 dark:block" />
            <ThemeToggle />
          </header>
          <main className="flex-1 p-4 md:p-6 lg:p-8">{children}</main>
        </div>
      </div>
      <div className="fixed right-4 top-12 z-40 hidden lg:block">
        <ThemeToggle />
      </div>
    </div>
  );
}
