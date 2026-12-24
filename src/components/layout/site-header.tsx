"use client";

import Link from "next/link";
import { useState } from "react";
import { LogoMark } from "@/components/brand/logo";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useSession } from "@/lib/use-session";

const links = [
  { href: "/features", label: "Features" },
  { href: "/pricing", label: "Pricing" },
  { href: "/demo", label: "Demo" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const session = useSession();

  return (
    <header className="sticky top-3 z-40 px-4 md:px-6">
      <div className="mx-auto flex h-[4.5rem] max-w-6xl items-center justify-between rounded-2xl border bg-background/85 px-5 shadow-sm backdrop-blur-xl">
        <Link href="/" className="flex items-center" aria-label="Servora home">
          <LogoMark variant="light" className="h-10" />
        </Link>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Main">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-sm font-medium text-foreground/80 transition-colors hover:text-foreground"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          {session === undefined ? (
            <span className="hidden h-10 w-28 sm:inline-block" aria-hidden />
          ) : session ? (
            <Link
              href="/merchant/overview"
              className="hidden h-10 items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-md shadow-primary/25 transition-all hover:bg-primary/90 active:scale-[0.97] sm:inline-flex"
            >
              Dashboard
            </Link>
          ) : (
            <>
              <Button variant="ghost" size="sm" asChild className="hidden sm:inline-flex">
                <Link href="/login">Sign in</Link>
              </Button>
              <Link
                href="/demo"
                className="hidden h-10 items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-md shadow-primary/25 transition-all hover:bg-primary/90 active:scale-[0.97] sm:inline-flex"
              >
                Try it free
              </Link>
            </>
          )}

          {/* mobile: circle hamburger (reference style) */}
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <button
                aria-label="Open menu"
                className={cn(
                  "flex h-11 w-11 items-center justify-center rounded-full bg-ink text-ink-foreground transition-transform active:scale-95 md:hidden",
                )}
              >
                <span className="flex flex-col items-center gap-[5px]">
                  <span className="block h-[2px] w-4 rounded-full bg-current" />
                  <span className="block h-[2px] w-4 rounded-full bg-current" />
                </span>
              </button>
            </SheetTrigger>
            <SheetContent side="right">
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <nav className="mt-8 flex flex-col gap-1" aria-label="Mobile">
                {links.map((l) => (
                  <Button
                    key={l.href}
                    variant="ghost"
                    asChild
                    className="justify-start text-base"
                    onClick={() => setOpen(false)}
                  >
                    <Link href={l.href}>{l.label}</Link>
                  </Button>
                ))}
                {session ? (
                  <Button
                    asChild
                    className="mt-3 rounded-full"
                    onClick={() => setOpen(false)}
                  >
                    <Link href="/merchant/overview">Dashboard</Link>
                  </Button>
                ) : session === null ? (
                  <>
                    <Button
                      variant="ghost"
                      asChild
                      className="justify-start text-base"
                      onClick={() => setOpen(false)}
                    >
                      <Link href="/login">Sign in</Link>
                    </Button>
                    <Button
                      asChild
                      className="mt-3 rounded-full"
                      onClick={() => setOpen(false)}
                    >
                      <Link href="/demo">Try it free</Link>
                    </Button>
                  </>
                ) : null}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
