import type { Metadata } from "next";
import { UserPlus } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { InviteStaffDialog } from "@/components/merchant/invite-staff-dialog";
import { demo } from "@/server/demo";

export const metadata: Metadata = { title: "Staff" };

const roleVariant: Record<string, "default" | "secondary" | "muted" | "warning"> = {
  OWNER: "default",
  MANAGER: "secondary",
  KITCHEN: "warning",
  WAITER: "muted",
  RECEPTION: "muted",
};

export default function StaffPage() {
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
