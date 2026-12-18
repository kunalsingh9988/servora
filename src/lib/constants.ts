/**
 * Demo-mode constants. All data served by src/server/demo is synthetic;
 * no backend exists yet (see docs/IMPLEMENTATION_STATUS.md).
 */
export const DEMO_TENANT_ID = "tnt_brewbloom";
export const DEMO_OUTLET_ID = "out_brewbloom_main";
export const DEMO_SESSION_ID = "ses_demo_t5";
export const DEMO_QR_TOKEN = "svqr_k7Xm2pQ9vL4nR8tB";
export const DEMO_POINT_LABEL = "Table 5";

export const ORDER_STATUS_FLOW = [
  "PLACED",
  "ACCEPTED",
  "PREPARING",
  "READY",
  "SERVED",
  "COMPLETED",
] as const;

export const MAX_QTY_PER_LINE = 10;
