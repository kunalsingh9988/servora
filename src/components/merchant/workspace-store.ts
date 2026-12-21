"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { DietaryFlag, MenuCategory, MenuItem, PointType, ServicePoint } from "@/lib/types";

/* ------------------------------------------------------------------ */
/* Shapes                                                              */
/* ------------------------------------------------------------------ */

export interface WsTable {
  id: string;
  type: PointType;
  label: string;
  seats: number;
  /** opaque QR token — assigned when QR codes are generated */
  token: string | null;
}

export interface WsCategory {
  id: string;
  name: string;
  sortOrder: number;
}

export interface WsItem {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  pricePaise: number;
  dietary: DietaryFlag;
  /** compressed WebP dataURL, stored inline (kept small — max 640px) */
  imageDataUrl: string | null;
  popular: boolean;
  soldOut: boolean;
  available: boolean;
  published: boolean;
}

export type WsOrderStatus = import("@/lib/types").OrderStatus;

export interface WsOrderLine {
  name: string;
  qty: number;
  unitPricePaise: number;
  variantLabel?: string;
  options: string[];
  notes?: string;
}

export interface WsOrder {
  id: string;
  token: string;
  tableToken: string | null;
  tableLabel: string;
  guestName?: string;
  lines: WsOrderLine[];
  subtotalPaise: number;
  taxPaise: number;
  totalPaise: number;
  status: WsOrderStatus;
  paymentMethod: "COUNTER" | "ONLINE";
  placedAt: string;
}

/* ------------------------------------------------------------------ */
/* Config store — tables, categories, items, onboarding progress       */
/* ------------------------------------------------------------------ */

interface WorkspaceState {
  tables: WsTable[];
  categories: WsCategory[];
  items: WsItem[];
  wizardStep: number;
  qrGeneratedAt: string | null;

  setWizardStep: (step: number) => void;
  addTables: (count: number, type: PointType, prefix: string, seats: number) => void;
  addTable: (label: string, type: PointType, seats: number) => void;
  updateTable: (id: string, patch: Partial<WsTable>) => void;
  removeTable: (id: string) => void;

  addCategory: (name: string) => void;
  renameCategory: (id: string, name: string) => void;
  removeCategory: (id: string) => void;

  addItem: (item: Omit<WsItem, "id" | "soldOut" | "available" | "published" | "popular" | "imageDataUrl"> & Partial<Pick<WsItem, "imageDataUrl" | "popular">>) => void;
  updateItem: (id: string, patch: Partial<WsItem>) => void;
  removeItem: (id: string) => void;

  generateQrs: () => void;
  rotateToken: (tableId: string) => void;
  resetWorkspace: () => void;
}

const uid = (prefix: string) =>
  `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

const qrToken = () =>
  `wsqr_${Math.random().toString(36).slice(2, 10)}${Math.random().toString(36).slice(2, 10)}`;

const initial = {
  tables: [] as WsTable[],
  categories: [] as WsCategory[],
  items: [] as WsItem[],
  wizardStep: 0,
  qrGeneratedAt: null as string | null,
};

/**
 * The demo workspace's real configuration — what the owner enters during
 * onboarding. Persisted to localStorage; the backend replaces this with
 * tenant-scoped Postgres rows at launch.
 */
export const useWorkspace = create<WorkspaceState>()(
  persist(
    (set) => ({
      ...initial,

      setWizardStep: (wizardStep) => set({ wizardStep }),

      addTables: (count, type, prefix, seats) =>
        set((s) => {
          const start = s.tables.filter((t) => t.type === type).length;
          const rows: WsTable[] = Array.from({ length: count }, (_, i) => ({
            id: uid("wst"),
            type,
            label: `${prefix} ${start + i + 1}`,
            seats,
            token: null,
          }));
          return { tables: [...s.tables, ...rows] };
        }),

      addTable: (label, type, seats) =>
        set((s) => ({
          tables: [...s.tables, { id: uid("wst"), type, label, seats, token: null }],
        })),

      updateTable: (id, patch) =>
        set((s) => ({
          tables: s.tables.map((t) => (t.id === id ? { ...t, ...patch } : t)),
        })),

      removeTable: (id) =>
        set((s) => ({ tables: s.tables.filter((t) => t.id !== id) })),

      addCategory: (name) =>
        set((s) => ({
          categories: [
            ...s.categories,
            { id: uid("wsc"), name, sortOrder: s.categories.length + 1 },
          ],
        })),

      renameCategory: (id, name) =>
        set((s) => ({
          categories: s.categories.map((c) => (c.id === id ? { ...c, name } : c)),
        })),

      removeCategory: (id) =>
        set((s) => ({
          categories: s.categories.filter((c) => c.id !== id),
          items: s.items.filter((i) => i.categoryId !== id),
        })),

      addItem: (item) =>
        set((s) => ({
          items: [
            ...s.items,
            {
              soldOut: false,
              available: true,
              published: true,
              popular: false,
              imageDataUrl: null,
              ...item,
              id: uid("wsi"),
            },
          ],
        })),

      updateItem: (id, patch) =>
        set((s) => ({
          items: s.items.map((i) => (i.id === id ? { ...i, ...patch } : i)),
        })),

      removeItem: (id) =>
        set((s) => ({ items: s.items.filter((i) => i.id !== id) })),

      generateQrs: () =>
        set((s) => ({
          tables: s.tables.map((t) => (t.token ? t : { ...t, token: qrToken() })),
          qrGeneratedAt: new Date().toISOString(),
        })),

      rotateToken: (tableId) =>
        set((s) => ({
          tables: s.tables.map((t) => (t.id === tableId ? { ...t, token: qrToken() } : t)),
        })),

      resetWorkspace: () => set({ ...initial }),
    }),
    { name: "servora-workspace" },
  ),
);

/* ------------------------------------------------------------------ */
/* Live orders — written by guest checkout, read by merchant/KDS/staff */
/* ------------------------------------------------------------------ */

interface LiveOrdersState {
  orders: WsOrder[];
  placeOrder: (order: Omit<WsOrder, "id" | "token" | "status" | "placedAt">) => WsOrder;
  advance: (token: string, status: WsOrderStatus) => void;
  clearAll: () => void;
}

export const useLiveOrders = create<LiveOrdersState>()(
  persist(
    (set, get) => ({
      orders: [],
      placeOrder: (order) => {
        const seq = get().orders.length + 1;
        const full: WsOrder = {
          ...order,
          id: uid("wso"),
          token: `wso_${String(1000 + seq)}`,
          status: "PLACED",
          placedAt: new Date().toISOString(),
        };
        set((s) => ({ orders: [full, ...s.orders] }));
        return full;
      },
      advance: (token, status) =>
        set((s) => ({
          orders: s.orders.map((o) => (o.token === token ? { ...o, status } : o)),
        })),
      clearAll: () => set({ orders: [] }),
    }),
    { name: "servora-live-orders" },
  ),
);

/* ------------------------------------------------------------------ */
/* Guest context — which table the scanned QR belongs to               */
/* ------------------------------------------------------------------ */

interface GuestSessionState {
  tableToken: string | null;
  tableLabel: string | null;
  setTable: (token: string | null, label: string | null) => void;
}

export const useGuestSession = create<GuestSessionState>()(
  persist(
    (set) => ({
      tableToken: null,
      tableLabel: null,
      setTable: (tableToken, tableLabel) => set({ tableToken, tableLabel }),
    }),
    { name: "servora-guest-session" },
  ),
);

/* ------------------------------------------------------------------ */
/* Adapters — expose workspace rows in the spec's domain types so      */
/* existing components (ItemsTable, QrGrid, MenuBrowser) consume them  */
/* unchanged.                                                          */
/* ------------------------------------------------------------------ */

export function wsServicePoints(tables: WsTable[]): ServicePoint[] {
  return tables.map((t) => ({
    id: t.id,
    outletId: "ws_outlet",
    type: t.type,
    label: t.label,
    active: true,
  }));
}

export function wsCategories(categories: WsCategory[]): MenuCategory[] {
  return categories.map((c) => ({
    id: c.id,
    outletId: "ws_outlet",
    name: c.name,
    sortOrder: c.sortOrder,
    published: true,
  }));
}

export function wsMenuItems(items: WsItem[]): MenuItem[] {
  return items.map((i) => ({
    id: i.id,
    outletId: "ws_outlet",
    categoryId: i.categoryId,
    name: i.name,
    description: i.description,
    pricePaise: i.pricePaise,
    dietary: i.dietary,
    popular: i.popular,
    available: i.available,
    published: i.published,
    soldOut: i.soldOut,
    imageUrl: i.imageDataUrl ?? undefined,
  }));
}

/** Adapt a live workspace order into the spec's Order shape so the shared
 * tables, boards and trackers render it unchanged. */
export function wsOrderToOrder(o: WsOrder): import("@/lib/types").Order {
  return {
    id: o.id,
    tenantId: "ws_tenant",
    outletId: "ws_outlet",
    sessionId: o.tableToken ?? "ws_session",
    pointLabel: o.tableLabel,
    number: o.token.replace("wso_", "#"),
    publicToken: o.token,
    status: o.status,
    paymentStatus: o.paymentMethod === "ONLINE" ? "CAPTURED" : "PENDING",
    paymentMethod: o.paymentMethod === "ONLINE" ? "ONLINE" : "PAY_AT_COUNTER",
    items: o.lines.map((l) => ({
      itemId: l.name,
      name: l.name,
      qty: l.qty,
      unitPricePaise: l.unitPricePaise,
      variantLabel: l.variantLabel,
      options: l.options,
      notes: l.notes,
      lineTotalPaise: l.unitPricePaise * l.qty,
    })),
    subtotalPaise: o.subtotalPaise,
    taxPaise: o.taxPaise,
    totalPaise: o.totalPaise,
    placedAt: o.placedAt,
    version: 1,
    guestName: o.guestName,
  };
}
