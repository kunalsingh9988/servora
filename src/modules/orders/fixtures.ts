import type { Bill, Order } from "@/lib/types";
import {
  DEMO_OUTLET_ID,
  DEMO_SESSION_ID,
  DEMO_TENANT_ID,
} from "@/lib/constants";

const mins = (n: number) => new Date(Date.now() - n * 60_000).toISOString();

const o = (p: Partial<Order> & Pick<Order, "id" | "number" | "pointLabel" | "sessionId" | "status" | "paymentStatus" | "paymentMethod" | "items" | "placedAt">): Order => {
  const subtotalPaise = p.items.reduce((s, i) => s + i.lineTotalPaise, 0);
  const taxPaise = Math.round(subtotalPaise * 0.05);
  return {
    tenantId: DEMO_TENANT_ID,
    outletId: DEMO_OUTLET_ID,
    publicToken: `tok_${p.id}`,
    version: 1,
    subtotalPaise,
    taxPaise,
    totalPaise: subtotalPaise + taxPaise,
    ...p,
  };
};

export const orders: Order[] = [
  o({
    id: "ord_1042",
    number: "#1042",
    pointLabel: "Table 5",
    sessionId: DEMO_SESSION_ID,
    status: "PLACED",
    paymentStatus: "NOT_REQUIRED",
    paymentMethod: "PAY_AT_COUNTER",
    placedAt: mins(6),
    items: [
      { itemId: "item_cappuccino", name: "Cappuccino", qty: 2, unitPricePaise: 20000, variantLabel: "Large (300ml)", options: ["Oat milk"], notes: "Extra hot please", lineTotalPaise: 48000 },
      { itemId: "item_fries", name: "Masala Fries", qty: 1, unitPricePaise: 13000, variantLabel: undefined, options: ["Peri-peri sprinkle"], lineTotalPaise: 15000 },
    ],
  }),
  o({
    id: "ord_1041",
    number: "#1041",
    pointLabel: "Table 5",
    sessionId: DEMO_SESSION_ID,
    status: "ACCEPTED",
    paymentStatus: "CAPTURED",
    paymentMethod: "ONLINE",
    placedAt: mins(18),
    items: [
      { itemId: "item_paneer", name: "Paneer Tikka Sandwich", qty: 1, unitPricePaise: 24000, options: ["Sourdough", "Cheese slice"], lineTotalPaise: 28000 },
      { itemId: "item_masalachai", name: "Masala Chai", qty: 2, unitPricePaise: 8000, options: [], lineTotalPaise: 16000 },
    ],
  }),
  o({
    id: "ord_1040",
    number: "#1040",
    pointLabel: "Table 2",
    sessionId: "ses_t2",
    status: "PREPARING",
    paymentStatus: "CAPTURED",
    paymentMethod: "ONLINE",
    placedAt: mins(24),
    items: [
      { itemId: "item_keema", name: "Chicken Keema Pav", qty: 1, unitPricePaise: 34000, options: [], notes: "No onion", lineTotalPaise: 34000 },
      { itemId: "item_coldbrew", name: "Cold Brew Tonic", qty: 1, unitPricePaise: 22000, options: [], lineTotalPaise: 22000 },
    ],
  }),
  o({
    id: "ord_1039",
    number: "#1039",
    pointLabel: "Table 7",
    sessionId: "ses_t7",
    status: "READY",
    paymentStatus: "NOT_REQUIRED",
    paymentMethod: "PAY_AT_COUNTER",
    placedAt: mins(35),
    items: [
      { itemId: "item_flatbread", name: "Margherita Flatbread", qty: 1, unitPricePaise: 32000, options: [], lineTotalPaise: 32000 },
      { itemId: "item_lassi", name: "Mango Lassi", qty: 3, unitPricePaise: 14000, options: [], lineTotalPaise: 42000 },
    ],
  }),
  o({
    id: "ord_1038",
    number: "#1038",
    pointLabel: "Table 5",
    sessionId: DEMO_SESSION_ID,
    status: "SERVED",
    paymentStatus: "CAPTURED",
    paymentMethod: "ONLINE",
    placedAt: mins(41),
    items: [
      { itemId: "item_espresso", name: "Espresso", qty: 1, unitPricePaise: 12000, options: ["Extra espresso shot"], lineTotalPaise: 17000 },
      { itemId: "item_brownie", name: "Classic Fudge Brownie", qty: 1, unitPricePaise: 16000, options: ["Vanilla gelato"], lineTotalPaise: 22000 },
    ],
  }),
  o({
    id: "ord_1037",
    number: "#1037",
    pointLabel: "Table 3",
    sessionId: "ses_t3_closed",
    status: "COMPLETED",
    paymentStatus: "CAPTURED",
    paymentMethod: "ONLINE",
    placedAt: mins(160),
    items: [
      { itemId: "item_bhurji", name: "Egg Bhurji Toast", qty: 2, unitPricePaise: 18000, options: [], lineTotalPaise: 36000 },
      { itemId: "item_filter", name: "South Indian Filter Coffee", qty: 2, unitPricePaise: 10000, options: [], lineTotalPaise: 20000 },
    ],
  }),
  o({
    id: "ord_1036",
    number: "#1036",
    pointLabel: "Table 4",
    sessionId: "ses_t4_closed",
    status: "REJECTED",
    paymentStatus: "NOT_REQUIRED",
    paymentMethod: "PAY_AT_COUNTER",
    placedAt: mins(95),
    items: [
      { itemId: "item_cooler", name: "Kokum Cooler", qty: 2, unitPricePaise: 12000, options: [], lineTotalPaise: 24000 },
    ],
  }),
  o({
    id: "ord_1035",
    number: "#1035",
    pointLabel: "Counter 1",
    sessionId: "ses_c1_closed",
    status: "COMPLETED",
    paymentStatus: "CAPTURED",
    paymentMethod: "CASH",
    placedAt: mins(210),
    items: [
      { itemId: "item_club", name: "Veg Club Sandwich", qty: 1, unitPricePaise: 21000, options: [], lineTotalPaise: 21000 },
      { itemId: "item_cheesecake", name: "Basque Cheesecake", qty: 1, unitPricePaise: 26000, options: [], lineTotalPaise: 26000 },
    ],
  }),
  o({
    id: "ord_1034",
    number: "#1034",
    pointLabel: "Table 6",
    sessionId: "ses_t6_closed",
    status: "COMPLETED",
    paymentStatus: "CAPTURED",
    paymentMethod: "ONLINE",
    placedAt: mins(280),
    items: [
      { itemId: "item_tiramisu", name: "Tiramisu Cup", qty: 2, unitPricePaise: 28000, options: [], lineTotalPaise: 56000 },
    ],
  }),
  o({
    id: "ord_1033",
    number: "#1033",
    pointLabel: "Table 1",
    sessionId: "ses_t1_closed",
    status: "CANCELLED",
    paymentStatus: "REFUNDED",
    paymentMethod: "ONLINE",
    placedAt: mins(320),
    items: [
      { itemId: "item_maggi", name: "Masala Maggi", qty: 2, unitPricePaise: 11000, options: ["Cheese"], lineTotalPaise: 30000 },
    ],
  }),
  o({
    id: "ord_1032",
    number: "#1032",
    pointLabel: "Table 7",
    sessionId: "ses_t7",
    status: "SERVED",
    paymentStatus: "NOT_REQUIRED",
    paymentMethod: "PAY_AT_COUNTER",
    placedAt: mins(15),
    items: [
      { itemId: "item_masalachai", name: "Masala Chai", qty: 3, unitPricePaise: 8000, options: [], lineTotalPaise: 24000 },
      { itemId: "item_fries", name: "Masala Fries", qty: 2, unitPricePaise: 13000, options: [], lineTotalPaise: 26000 },
    ],
  }),
  o({
    id: "ord_1031",
    number: "#1031",
    pointLabel: "Table 8",
    sessionId: "ses_t8_closed",
    status: "COMPLETED",
    paymentStatus: "FAILED",
    paymentMethod: "ONLINE",
    placedAt: mins(400),
    items: [
      { itemId: "item_cappuccino", name: "Cappuccino", qty: 1, unitPricePaise: 16000, variantLabel: "Small (180ml)", options: ["Dairy"], lineTotalPaise: 16000 },
    ],
  }),
];

export const bills: Bill[] = [
  {
    id: "bill_t5",
    sessionId: DEMO_SESSION_ID,
    pointLabel: "Table 5",
    state: "OPEN",
    orderIds: ["ord_1038", "ord_1041", "ord_1042"],
    subtotalPaise: 146000,
    taxPaise: 7300,
    totalPaise: 153300,
    paidPaise: 46200 + 40950, // 1038 + 1041 captured
    openedAt: mins(48),
  },
  {
    id: "bill_t7",
    sessionId: "ses_t7",
    pointLabel: "Table 7",
    state: "OPEN",
    orderIds: ["ord_1032", "ord_1039"],
    subtotalPaise: 124000,
    taxPaise: 6200,
    totalPaise: 130200,
    paidPaise: 0,
    openedAt: mins(21),
  },
  {
    id: "bill_t3",
    sessionId: "ses_t3_closed",
    pointLabel: "Table 3",
    state: "SETTLED",
    orderIds: ["ord_1037"],
    subtotalPaise: 56000,
    taxPaise: 2800,
    totalPaise: 58800,
    paidPaise: 58800,
    openedAt: mins(190),
  },
];
