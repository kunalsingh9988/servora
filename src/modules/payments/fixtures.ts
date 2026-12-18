import type { PaymentAttempt, Refund } from "@/lib/types";

const mins = (n: number) => new Date(Date.now() - n * 60_000).toISOString();

export const paymentAttempts: PaymentAttempt[] = [
  { id: "pay_1042", provider: "cash", orderId: "ord_1042", pointLabel: "Table 5", state: "PENDING", amountPaise: 66150, createdAt: mins(6) },
  { id: "pay_1041", provider: "razorpay", orderId: "ord_1041", pointLabel: "Table 5", state: "CAPTURED", amountPaise: 46200, externalRef: "pay_RzX8kLm2nQ", createdAt: mins(18) },
  { id: "pay_1040", provider: "razorpay", orderId: "ord_1040", pointLabel: "Table 2", state: "CAPTURED", amountPaise: 58800, externalRef: "pay_RzW4jHs8pM", createdAt: mins(24) },
  { id: "pay_1038", provider: "razorpay", orderId: "ord_1038", pointLabel: "Table 5", state: "CAPTURED", amountPaise: 40950, externalRef: "pay_RzV2fGt6kL", createdAt: mins(41) },
  { id: "pay_1037", provider: "razorpay", orderId: "ord_1037", pointLabel: "Table 3", state: "CAPTURED", amountPaise: 58800, externalRef: "pay_RzU9dEw3jH", createdAt: mins(160) },
  { id: "pay_1035", provider: "cash", orderId: "ord_1035", pointLabel: "Counter 1", state: "CAPTURED", amountPaise: 49350, createdAt: mins(205) },
  { id: "pay_1034", provider: "razorpay", orderId: "ord_1034", pointLabel: "Table 6", state: "CAPTURED", amountPaise: 58800, externalRef: "pay_RzT5cVb1fG", createdAt: mins(280) },
  { id: "pay_1033", provider: "razorpay", orderId: "ord_1033", pointLabel: "Table 1", state: "EXPIRED", amountPaise: 31500, externalRef: "pay_RzS1aZx9dS", createdAt: mins(320) },
  { id: "pay_1031", provider: "razorpay", orderId: "ord_1031", pointLabel: "Table 8", state: "FAILED", amountPaise: 16800, externalRef: "pay_RzR7yXw5aQ", createdAt: mins(400) },
  { id: "pay_1030", provider: "razorpay", orderId: "ord_1030", pointLabel: "Table 2", state: "CAPTURED", amountPaise: 27300, externalRef: "pay_RzQ3vNm2bP", createdAt: mins(510) },
];

export const refunds: Refund[] = [
  {
    id: "rf_001",
    paymentId: "pay_1033",
    orderNumber: "#1033",
    pointLabel: "Table 1",
    amountPaise: 31500,
    reason: "Guest left before service — order cancelled after capture",
    state: "PROCESSED",
    requestedBy: "Priya Verma (Manager)",
    createdAt: mins(300),
  },
  {
    id: "rf_002",
    paymentId: "pay_1034",
    orderNumber: "#1034",
    pointLabel: "Table 6",
    amountPaise: 12600,
    reason: "One tiramisu returned — partial refund",
    state: "REQUESTED",
    requestedBy: "Priya Verma (Manager)",
    createdAt: mins(25),
  },
];
