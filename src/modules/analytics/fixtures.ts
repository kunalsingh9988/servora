/** Synthetic analytics for the demo tenant — Asia/Kolkata day boundaries. */

export const revenueSeries7d = [
  { day: "Fri", ordered: 412000, captured: 389000 },
  { day: "Sat", ordered: 648000, captured: 601000 },
  { day: "Sun", ordered: 720000, captured: 682000 },
  { day: "Mon", ordered: 356000, captured: 340000 },
  { day: "Tue", ordered: 402000, captured: 371000 },
  { day: "Wed", ordered: 455000, captured: 429000 },
  { day: "Thu", ordered: 501000, captured: 468000 },
];

export const ordersByHour = [
  { hour: "8a", count: 6 }, { hour: "9a", count: 11 }, { hour: "10a", count: 14 },
  { hour: "11a", count: 12 }, { hour: "12p", count: 21 }, { hour: "1p", count: 26 },
  { hour: "2p", count: 18 }, { hour: "3p", count: 9 }, { hour: "4p", count: 12 },
  { hour: "5p", count: 16 }, { hour: "6p", count: 19 }, { hour: "7p", count: 24 },
  { hour: "8p", count: 28 }, { hour: "9p", count: 22 }, { hour: "10p", count: 10 },
];

export const topItems = [
  { name: "Cappuccino", qty: 86, revenuePaise: 1449000 },
  { name: "Paneer Tikka Sandwich", qty: 54, revenuePaise: 1408000 },
  { name: "Masala Chai", qty: 121, revenuePaise: 968000 },
  { name: "Masala Fries", qty: 63, revenuePaise: 859000 },
  { name: "Basque Cheesecake", qty: 29, revenuePaise: 754000 },
];

export const paymentMethodSplit = [
  { method: "Online (UPI/cards)", value: 68 },
  { method: "Pay at counter", value: 24 },
  { method: "Cash settle", value: 8 },
];

export const todayKpis = {
  ordersToday: 34,
  grossOrderedPaise: 501000,
  capturedPaise: 468000,
  pendingPaise: 19800,
  failedCount: 2,
  activeTables: 3,
  openRequests: 2,
  avgOrderValuePaise: 14735,
  acceptanceRate: 0.94,
};
