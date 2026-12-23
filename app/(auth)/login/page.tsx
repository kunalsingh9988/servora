import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle className="text-xl">Staff sign in</CardTitle>
        <p className="text-sm text-muted-foreground">
          Owners, managers, kitchen and service staff
        </p>
      </CardHeader>
      <CardContent>
        <Suspense><LoginForm /></Suspense>
        <p className="mt-4 text-center text-sm text-muted-foreground">
          <Link href="/reset-password" className="text-primary hover:underline dark:text-brand-lavender">
            Forgot password?
          </Link>
        </p>
        <p className="mt-2 text-center text-xs text-muted-foreground">
          Guests never need an account — scan the table QR to order.
        </p>
      </CardContent>
    </Card>
  );
}
