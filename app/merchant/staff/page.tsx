import type { Metadata } from "next";
import { UserPlus } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { InviteStaffDialog } from "@/components/merchant/invite-staff-dialog";
import { demo } from "@/server/demo";
import { getTenantContext, getServerUser } from "@/server/tenant";
import { createServerSupabase } from "@/lib/supabase/server";
import { ProvisioningState } from "@/components/merchant/provisioning-state";

export const metadata: Metadata = { title: "Staff" };
export const dynamic = "force-dynamic";

const roleVariant: Record<string, "default" | "secondary" | "muted" | "warning"> = {
  OWNER: "default",
  MANAGER: "secondary",
  KITCHEN: "warning",
  WAITER: "muted",
  RECEPTION: "muted",
};

export default async function StaffPage() {
  const [ctx, user] = await Promise.all([getTenantContext(), getServerUser()]);

  if (ctx) {
    const supabase = await createServerSupabase();
    const { data: members } = await supabase
      .from("tenant_members")
      .select("user_id, role, full_name")
      .eq("tenant_id", ctx.tenantId);
    return (
      <>
        <PageHeader
          title="Staff"
          description="Your team — roles are enforced on the server, not in the UI"
        >
          <InviteStaffDialog>
            <Button>
              <UserPlus className="h-4 w-4" /> Invite staff
            </Button>
          </InviteStaffDialog>
        </PageHeader>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {(members ?? []).map((m) => {
            const name = m.full_name ?? "Team member";
            const initials = name.split(/\s+/).map((w: string) => w[0]).slice(0, 2).join("").toUpperCase();
            return (
              <Card key={m.user_id}>
                <CardContent className="flex items-center gap-3 p-4">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback className="bg-primary text-xs text-primary-foreground">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{name}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {m.user_id === ctx.user.id ? ctx.user.email ?? "you" : "member"} · {m.user_id === ctx.user.id ? "you" : ""}
                    </p>
                  </div>
                  <Badge variant={roleVariant[m.role] ?? "muted"}>{m.role.toLowerCase()}</Badge>
                </CardContent>
              </Card>
            );
          })}
        </div>
        <p className="mt-4 rounded-lg bg-muted/60 p-3 text-xs text-muted-foreground">
          Inviting kitchen and service staff is being finished — soon you will
          invite them by email and they will only see what their role allows.
        </p>
      </>
    );
  }

  if (user) return <ProvisioningState />;

  const staff = demo.staffMembers;
  return (
    <>
      <PageHeader
        title="Staff"
        description="One-time invitations; roles are enforced on the server, not in the UI"
      >
        <InviteStaffDialog>
          <Button>
            <UserPlus className="h-4 w-4" /> Invite staff
          </Button>
        </InviteStaffDialog>
      </PageHeader>
      <div className="grid gap-3 md:grid-cols-2">
        {staff.map((s) => (
          <Card key={s.id}>
            <CardContent className="flex items-center gap-4 p-4">
              <Avatar className="h-10 w-10">
                <AvatarFallback>
                  {s.name === "— pending —"
                    ? "?"
                    : s.name.split(" ").map((n) => n[0]).join("")}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{s.name}</p>
                <p className="truncate text-xs text-muted-foreground">{s.email}</p>
                {s.invitedBy && (
                  <p className="text-xs text-muted-foreground">
                    invited by {s.invitedBy}
                  </p>
                )}
              </div>
              <div className="flex flex-col items-end gap-1.5">
                <Badge variant={roleVariant[s.role] ?? "muted"}>{s.role}</Badge>
                <Badge variant={s.status === "ACTIVE" ? "success" : "warning"}>
                  {s.status.toLowerCase()}
                </Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      <p className="mt-4 text-xs text-muted-foreground">
        Removing access takes effect immediately; every role change is audited.
      </p>
    </>
  );
}
