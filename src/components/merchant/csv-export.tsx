"use client";

import { Download } from "lucide-react";
import type { Order } from "@/lib/types";
import { Button } from "@/components/ui/button";

/** Spreadsheet formula-injection guard: prefix dangerous leading chars. */
function safeCell(v: string) {
  return /^[=+\-@\t]/.test(v) ? `'${v}` : v;
}

export function CsvExportButton({ orders }: { orders: Order[] }) {
  function download() {
    const rows = [
      ["order_number", "point", "status", "payment_status", "method", "subtotal_paise", "tax_paise", "total_paise", "placed_at"],
      ...orders.map((o) => [
        o.number,
        o.pointLabel,
        o.status,
        o.paymentStatus,
        o.paymentMethod,
        String(o.subtotalPaise),
        String(o.taxPaise),
        String(o.totalPaise),
        o.placedAt,
      ]),
    ];
    const csv = rows
      .map((r) => r.map((c) => `"${safeCell(c).replaceAll('"', '""')}"`).join(","))
      .join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `servora-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }
  return (
    <Button variant="outline" onClick={download}>
      <Download className="h-4 w-4" /> Export CSV
    </Button>
  );
}
