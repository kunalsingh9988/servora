import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { DemoBanner } from "@/components/layout/demo-banner";
import { ThemeToggle } from "@/components/layout/theme-toggle";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col bg-muted/40">
      <DemoBanner />
      <header className="flex items-center justify-between p-4">
        <Link href="/" aria-label="Servora home">
          <Logo variant="light" className="h-7 dark:hidden" />
          <Logo variant="dark" className="hidden h-7 dark:block" />
        </Link>
        <ThemeToggle />
      </header>
      <main className="flex flex-1 items-center justify-center p-4">
        {children}
      </main>
      <p className="pb-6 text-center text-xs text-muted-foreground">
        Workforce sign-in · roles are enforced server-side after the backend ships
      </p>
    </div>
  );
}
