/** Domain types mirroring the spec data contract (docs/PRODUCT_SPEC.md §7). */

export type TenantStatus = "TRIAL" | "ACTIVE" | "SUSPENDED" | "ARCHIVED";
export type Role =
  | "OWNER"
  | "MANAGER"
  | "KITCHEN"
  | "WAITER"
  | "RECEPTION"
  | "PLATFORM_SUPPORT"
  | "PLATFORM_ADMIN";

export interface Business {
  id: string;
  slug: string;
  legalName: string;
  tradingName: string;
  status: TenantStatus;
  timezone: string;
  currency: "INR";
  city: string;
}

export type OutletType = "CAFE" | "RESTAURANT" | "COUNTER" | "HOTEL";

export interface Outlet {
  id: string;
  tenantId: string;
  slug: string;
  type: OutletType;
  name: string;
  city: string;
  address: string;
  phone: string;
  hours: { open: string; close: string; note?: string };
  status: "OPEN" | "PAUSED" | "CLOSED";
  serviceModes: ("DINE_IN" | "COUNTER_PICKUP" | "ROOM_SERVICE")[];
  acceptingOrders: boolean;
}

export type PointType = "TABLE" | "COUNTER" | "ROOM";

export interface ServicePoint {
  id: string;
  outletId: string;
  type: PointType;
  label: string;
  active: boolean;
  sessionId?: string;
}

export type SessionState = "OPEN" | "CLOSING" | "CLOSED";

export interface ServiceSession {
  id: string;
  pointId: string;
  pointLabel: string;
  outletId: string;
  state: SessionState;
  openedAt: string;
  guests: number;
  requiresPin: boolean;
}

export type DietaryFlag = "VEG" | "NON_VEG" | "EGG";

export interface MenuCategory {
  id: string;
  outletId: string;
  name: string;
  nameHi?: string;
  sortOrder: number;
  published: boolean;
}

export interface OptionItem {
  id: string;
  label: string;
  priceDeltaPaise: number;
  available: boolean;
}

export interface OptionGroup {
  id: string;
  label: string;
  required: boolean;
  min: number;
  max: number;
  options: OptionItem[];
}

export interface Variant {
  id: string;
  label: string;
  pricePaise: number;
  available: boolean;
}

export interface MenuItem {
  id: string;
  outletId: string;
  categoryId: string;
  name: string;
  nameHi?: string;
  description: string;
  pricePaise: number;
  dietary: DietaryFlag;
  popular?: boolean;
  available: boolean;
  published: boolean;
  allergens?: string[];
  /** compressed image (dataURL in demo workspace, CDN url in production) */
  imageUrl?: string;
  variants?: Variant[];
  optionGroups?: OptionGroup[];
  soldOut?: boolean;
}

export type OrderStatus =
  | "AWAITING_PAYMENT"
  | "PLACED"
  | "ACCEPTED"
  | "PREPARING"
  | "READY"
  | "SERVED"
  | "COMPLETED"
  | "REJECTED"
  | "CANCELLED";

export type PaymentState =
  | "NOT_REQUIRED"
  | "CREATED"
  | "PENDING"
  | "CAPTURED"
  | "FAILED"
  | "EXPIRED"
  | "PARTIALLY_REFUNDED"
  | "REFUNDED";

export type PaymentMethod = "ONLINE" | "PAY_AT_COUNTER" | "CASH";

export interface OrderItemSnapshot {
  itemId: string;
  name: string;
  qty: number;
  unitPricePaise: number;
  variantLabel?: string;
  options: string[];
  notes?: string;
  lineTotalPaise: number;
}

export interface Order {
  id: string;
  tenantId: string;
  outletId: string;
  sessionId: string;
  pointLabel: string;
  number: string;
  publicToken: string;
  status: OrderStatus;
  paymentStatus: PaymentState;
  paymentMethod: PaymentMethod;
  items: OrderItemSnapshot[];
  subtotalPaise: number;
  taxPaise: number;
  totalPaise: number;
  placedAt: string;
  version: number;
  guestName?: string;
}

export type BillState = "OPEN" | "PAYMENT_PENDING" | "SETTLED" | "CLOSED";

export interface Bill {
  id: string;
  sessionId: string;
  pointLabel: string;
  state: BillState;
  orderIds: string[];
  subtotalPaise: number;
  taxPaise: number;
  totalPaise: number;
  paidPaise: number;
  openedAt: string;
}

export type PaymentAttemptState =
  | "CREATED"
  | "PENDING"
  | "CAPTURED"
  | "FAILED"
  | "EXPIRED";

export interface PaymentAttempt {
  id: string;
  provider: "mock" | "razorpay" | "cash";
  orderId?: string;
  billId?: string;
  pointLabel: string;
  state: PaymentAttemptState;
  amountPaise: number;
  createdAt: string;
  externalRef?: string;
}

export type RefundState = "REQUESTED" | "PENDING" | "PROCESSED" | "FAILED";

export interface Refund {
  id: string;
  paymentId: string;
  orderNumber: string;
  pointLabel: string;
  amountPaise: number;
  reason: string;
  state: RefundState;
  requestedBy: string;
  createdAt: string;
}

export type ServiceRequestType = "WAITER" | "BILL" | "ASSISTANCE" | "WATER";
export type ServiceRequestStatus =
  | "OPEN"
  | "ACKNOWLEDGED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED";

export interface ServiceRequest {
  id: string;
  tenantId: string;
  pointLabel: string;
  type: ServiceRequestType;
  status: ServiceRequestStatus;
  assignee?: string;
  createdAt: string;
}

export interface Feedback {
  id: string;
  tenantId: string;
  pointLabel: string;
  orderNumber?: string;
  rating: number;
  comment: string;
  guestName?: string;
  createdAt: string;
}

export type MemberStatus = "ACTIVE" | "INVITED" | "SUSPENDED";

export interface StaffMember {
  id: string;
  tenantId: string;
  name: string;
  email: string;
  role: Role;
  outletNames: string[];
  status: MemberStatus;
  invitedBy?: string;
}

export interface Plan {
  slug: string;
  name: string;
  monthlyPaise: number | null; // null only for legacy unpriced rows — catalog is priced (src/lib/plans.ts)
  includedPoints: number;
  includedOutlets: number;
  features: string[];
}

export interface Subscription {
  tenantId: string;
  tenantName: string;
  planSlug: string;
  state: "TRIAL" | "ACTIVE" | "PAST_DUE" | "CANCELLED";
  trialEndsAt?: string;
  renewsAt?: string;
  override?: { reason: string; expiresAt: string };
}

export interface AuditLog {
  id: string;
  tenantName?: string;
  actor: string;
  action: string;
  target: string;
  at: string;
  metadata?: string;
}

export interface SupportTicket {
  id: string;
  tenantName: string;
  subject: string;
  priority: "LOW" | "NORMAL" | "HIGH" | "URGENT";
  status: "OPEN" | "IN_PROGRESS" | "RESOLVED";
  assignee?: string;
  createdAt: string;
}
