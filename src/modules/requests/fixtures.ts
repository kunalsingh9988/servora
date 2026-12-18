import type { Feedback, ServiceRequest } from "@/lib/types";
import { DEMO_TENANT_ID } from "@/lib/constants";

const mins = (n: number) => new Date(Date.now() - n * 60_000).toISOString();

export const serviceRequests: ServiceRequest[] = [
  { id: "req_01", tenantId: DEMO_TENANT_ID, pointLabel: "Table 2", type: "WAITER", status: "OPEN", createdAt: mins(3) },
  { id: "req_02", tenantId: DEMO_TENANT_ID, pointLabel: "Table 5", type: "BILL", status: "ACKNOWLEDGED", assignee: "Sanya Gupta", createdAt: mins(9) },
  { id: "req_03", tenantId: DEMO_TENANT_ID, pointLabel: "Table 7", type: "WATER", status: "IN_PROGRESS", assignee: "Sanya Gupta", createdAt: mins(12) },
  { id: "req_04", tenantId: DEMO_TENANT_ID, pointLabel: "Counter 1", type: "ASSISTANCE", status: "OPEN", createdAt: mins(17) },
  { id: "req_05", tenantId: DEMO_TENANT_ID, pointLabel: "Table 3", type: "BILL", status: "COMPLETED", assignee: "Sanya Gupta", createdAt: mins(150) },
  { id: "req_06", tenantId: DEMO_TENANT_ID, pointLabel: "Table 6", type: "WAITER", status: "COMPLETED", assignee: "Sanya Gupta", createdAt: mins(260) },
];

export const feedback: Feedback[] = [
  { id: "fb_01", tenantId: DEMO_TENANT_ID, pointLabel: "Table 3", orderNumber: "#1037", rating: 5, comment: "Filter coffee was excellent. Ordering was super quick.", createdAt: mins(140) },
  { id: "fb_02", tenantId: DEMO_TENANT_ID, pointLabel: "Table 6", orderNumber: "#1034", rating: 4, comment: "Tiramisu great as always. Music a bit loud.", createdAt: mins(240) },
  { id: "fb_03", tenantId: DEMO_TENANT_ID, pointLabel: "Counter 1", orderNumber: "#1035", rating: 5, comment: "Loved not waiting in line to order.", createdAt: mins(190) },
  { id: "fb_04", tenantId: DEMO_TENANT_ID, pointLabel: "Table 1", orderNumber: "#1033", rating: 3, comment: "Order got cancelled but refund came through quickly.", createdAt: mins(300) },
  { id: "fb_05", tenantId: DEMO_TENANT_ID, pointLabel: "Table 8", rating: 4, comment: "Menu photos would help — otherwise smooth.", createdAt: mins(390) },
];
