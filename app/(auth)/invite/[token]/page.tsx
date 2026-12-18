import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const metadata: Metadata = { title: "Accept invitation" };

export default async function InvitePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  await params; // token validated server-side in production
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl">You&apos;re invited</CardTitle>
          <Badge variant="secondary">Waiter</Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          Brew &amp; Bloom Café — Supela · invited by Kunal Singh
        </p>
      </CardHeader>
      <CardContent>
        <form className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="name">Full name</Label>
            <Input id="name" required autoComplete="name" placeholder="Arjun Mehta" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="pw">Set password</Label>
            <Input id="pw" type="password" required autoComplete="new-password" minLength={8} />
          </div>
          <p className="text-xs text-muted-foreground">
            Invitations are single-use and expire. This demo link is illustrative.
          </p>
          <Button type="submit" className="w-full">
            Accept &amp; join team
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
