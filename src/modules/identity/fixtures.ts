import type { StaffMember } from "@/lib/types";
import { DEMO_TENANT_ID } from "@/lib/constants";

export const staffMembers: StaffMember[] = [
  {
    id: "usr_owner",
    tenantId: DEMO_TENANT_ID,
    name: "Kunal Singh",
    email: "kunal@brewbloom.example",
    role: "OWNER",
    outletNames: ["Brew & Bloom Café — Supela"],
    status: "ACTIVE",
  },
  {
    id: "usr_mgr",
    tenantId: DEMO_TENANT_ID,
    name: "Priya Verma",
    email: "priya@brewbloom.example",
    role: "MANAGER",
    outletNames: ["Brew & Bloom Café — Supela"],
    status: "ACTIVE",
    invitedBy: "Kunal Singh",
  },
  {
    id: "usr_kitchen",
    tenantId: DEMO_TENANT_ID,
    name: "Ramesh Kumar",
    email: "ramesh@brewbloom.example",
    role: "KITCHEN",
    outletNames: ["Brew & Bloom Café — Supela"],
    status: "ACTIVE",
    invitedBy: "Priya Verma",
  },
  {
    id: "usr_waiter",
    tenantId: DEMO_TENANT_ID,
    name: "Sanya Gupta",
    email: "sanya@brewbloom.example",
    role: "WAITER",
    outletNames: ["Brew & Bloom Café — Supela"],
    status: "ACTIVE",
    invitedBy: "Priya Verma",
  },
  {
    id: "usr_invited",
    tenantId: DEMO_TENANT_ID,
    name: "— pending —",
    email: "arjun@brewbloom.example",
    role: "WAITER",
    outletNames: ["Brew & Bloom Café — Supela"],
    status: "INVITED",
    invitedBy: "Kunal Singh",
  },
];
