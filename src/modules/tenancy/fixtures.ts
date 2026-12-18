import type {
  Business,
  Outlet,
  ServicePoint,
  ServiceSession,
} from "@/lib/types";
import {
  DEMO_OUTLET_ID,
  DEMO_QR_TOKEN,
  DEMO_SESSION_ID,
  DEMO_TENANT_ID,
} from "@/lib/constants";

export const businesses: Business[] = [
  {
    id: DEMO_TENANT_ID,
    slug: "brew-bloom",
    legalName: "Brew & Bloom Hospitality LLP",
    tradingName: "Brew & Bloom Café",
    status: "TRIAL",
    timezone: "Asia/Kolkata",
    currency: "INR",
    city: "Bhilai",
  },
  {
    id: "tnt_tandoori",
    slug: "tandoori-nights",
    legalName: "Tandoori Nights Foods Pvt Ltd",
    tradingName: "Tandoori Nights",
    status: "TRIAL",
    timezone: "Asia/Kolkata",
    currency: "INR",
    city: "Raipur",
  },
  {
    id: "tnt_suites",
    slug: "lakeview-suites",
    legalName: "Lakeview Suites Pvt Ltd",
    tradingName: "Lakeview Suites",
    status: "TRIAL",
    timezone: "Asia/Kolkata",
    currency: "INR",
    city: "Bhilai",
  },
];

export const outlets: Outlet[] = [
  {
    id: DEMO_OUTLET_ID,
    tenantId: DEMO_TENANT_ID,
    slug: "supela",
    type: "CAFE",
    name: "Brew & Bloom Café — Supela",
    city: "Bhilai",
    address: "Shop 12, Ground Floor, Zonal Market, Supela, Bhilai 490023",
    phone: "+91 98271 00001",
    hours: { open: "08:00", close: "23:00", note: "Kitchen closes 22:30" },
    status: "OPEN",
    serviceModes: ["DINE_IN", "COUNTER_PICKUP"],
    acceptingOrders: true,
  },
  {
    id: "out_tandoori_main",
    tenantId: "tnt_tandoori",
    slug: "telibandha",
    type: "RESTAURANT",
    name: "Tandoori Nights — Telibandha",
    city: "Raipur",
    address: "2nd Floor, City Centre Mall, Telibandha, Raipur 492001",
    phone: "+91 98930 00002",
    hours: { open: "12:00", close: "23:30" },
    status: "OPEN",
    serviceModes: ["DINE_IN"],
    acceptingOrders: true,
  },
  {
    id: "out_suites_main",
    tenantId: "tnt_suites",
    slug: "lakeview",
    type: "HOTEL",
    name: "Lakeview Suites",
    city: "Bhilai",
    address: "NH-6, Near Jayanti Stadium, Bhilai 490020",
    phone: "+91 78824 00003",
    hours: { open: "00:00", close: "23:59", note: "Room service 07:00–23:00" },
    status: "PAUSED",
    serviceModes: ["ROOM_SERVICE"],
    acceptingOrders: false,
  },
];

export const servicePoints: ServicePoint[] = [
  ...Array.from({ length: 8 }, (_, i) => ({
    id: `sp_t${i + 1}`,
    outletId: DEMO_OUTLET_ID,
    type: "TABLE" as const,
    label: `Table ${i + 1}`,
    active: true,
    sessionId:
      i + 1 === 5
        ? DEMO_SESSION_ID
        : i + 1 === 2
          ? "ses_t2"
          : i + 1 === 7
            ? "ses_t7"
            : i + 1 === 3
              ? "ses_t3_closed"
              : undefined,
  })),
  {
    id: "sp_c1",
    outletId: DEMO_OUTLET_ID,
    type: "COUNTER",
    label: "Counter 1",
    active: true,
  },
];

const mins = (n: number) => new Date(Date.now() - n * 60_000).toISOString();

export const sessions: ServiceSession[] = [
  {
    id: DEMO_SESSION_ID,
    pointId: "sp_t5",
    pointLabel: "Table 5",
    outletId: DEMO_OUTLET_ID,
    state: "OPEN",
    openedAt: mins(48),
    guests: 2,
    requiresPin: false,
  },
  {
    id: "ses_t2",
    pointId: "sp_t2",
    pointLabel: "Table 2",
    outletId: DEMO_OUTLET_ID,
    state: "OPEN",
    openedAt: mins(32),
    guests: 1,
    requiresPin: false,
  },
  {
    id: "ses_t7",
    pointId: "sp_t7",
    pointLabel: "Table 7",
    outletId: DEMO_OUTLET_ID,
    state: "OPEN",
    openedAt: mins(21),
    guests: 3,
    requiresPin: true,
  },
  {
    id: "ses_t3_closed",
    pointId: "sp_t3",
    pointLabel: "Table 3",
    outletId: DEMO_OUTLET_ID,
    state: "CLOSED",
    openedAt: mins(190),
    guests: 2,
    requiresPin: false,
  },
];

/** QR token registry — opaque tokens only; never table/tenant IDs in the URL. */
export const qrTokens: Record<
  string,
  { pointId: string; outletId: string; state: "ACTIVE" | "REVOKED" | "NO_SESSION" }
> = {
  [DEMO_QR_TOKEN]: { pointId: "sp_t5", outletId: DEMO_OUTLET_ID, state: "ACTIVE" },
  svqr_demoRevoked01: { pointId: "sp_t4", outletId: DEMO_OUTLET_ID, state: "REVOKED" },
  svqr_demoNoSession: { pointId: "sp_t6", outletId: DEMO_OUTLET_ID, state: "NO_SESSION" },
};
