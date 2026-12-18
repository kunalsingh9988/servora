"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEMO_SESSION_ID, MAX_QTY_PER_LINE } from "@/lib/constants";
import type { MenuItem } from "@/lib/types";

export interface CartLine {
  key: string;
  itemId: string;
  name: string;
  unitPricePaise: number;
  qty: number;
  variantLabel?: string;
  options: string[];
  notes?: string;
  dietary: MenuItem["dietary"];
}

interface CartState {
  sessionId: string;
  lines: CartLine[];
  add: (line: Omit<CartLine, "key">) => void;
  remove: (key: string) => void;
  setQty: (key: string, qty: number) => void;
  clear: () => void;
  count: () => number;
  subtotalPaise: () => number;
}

const lineKey = (l: Omit<CartLine, "key">) =>
  `${l.itemId}|${l.variantLabel ?? ""}|${[...l.options].sort().join(",")}|${l.notes ?? ""}`;

/**
 * Cart is session-scoped (per outlet service session) and held locally —
 * never trusted server-side; totals are re-quoted at checkout (§6.4).
 */
export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      sessionId: DEMO_SESSION_ID,
      lines: [],
      add: (line) =>
        set((s) => {
          const key = lineKey(line);
          const existing = s.lines.find((l) => l.key === key);
          if (existing)
            return {
              lines: s.lines.map((l) =>
                l.key === key
                  ? { ...l, qty: Math.min(MAX_QTY_PER_LINE, l.qty + line.qty) }
                  : l,
              ),
            };
          return { lines: [...s.lines, { ...line, key }] };
        }),
      remove: (key) => set((s) => ({ lines: s.lines.filter((l) => l.key !== key) })),
      setQty: (key, qty) =>
        set((s) => ({
          lines:
            qty <= 0
              ? s.lines.filter((l) => l.key !== key)
              : s.lines.map((l) =>
                  l.key === key ? { ...l, qty: Math.min(MAX_QTY_PER_LINE, qty) } : l,
                ),
        })),
      clear: () => set({ lines: [] }),
      count: () => get().lines.reduce((n, l) => n + l.qty, 0),
      subtotalPaise: () =>
        get().lines.reduce((s, l) => s + l.unitPricePaise * l.qty, 0),
    }),
    { name: "servora-cart" },
  ),
);
