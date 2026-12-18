import { Badge } from "@/components/ui/badge";
import type {
  BillState,
  OrderStatus,
  PaymentState,
  ServiceRequestStatus,
  SessionState,
  TenantStatus,
} from "@/lib/types";

const orderVariant: Record<OrderStatus, { v: "default" | "secondary" | "warning" | "success" | "destructive" | "muted"; label: string }> = {
  AWAITING_PAYMENT: { v: "warning", label: "Awaiting payment" },
  PLACED: { v: "default", label: "Placed" },
  ACCEPTED: { v: "secondary", label: "Accepted" },
  PREPARING: { v: "secondary", label: "Preparing" },
  READY: { v: "success", label: "Ready" },
  SERVED: { v: "success", label: "Served" },
  COMPLETED: { v: "muted", label: "Completed" },
  REJECTED: { v: "destructive", label: "Rejected" },
  CANCELLED: { v: "muted", label: "Cancelled" },
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const s = orderVariant[status];
  return <Badge variant={s.v}>{s.label}</Badge>;
}

const payVariant: Record<PaymentState, { v: "default" | "secondary" | "warning" | "success" | "destructive" | "muted" | "outline"; label: string }> = {
  NOT_REQUIRED: { v: "outline", label: "Pay later" },
  CREATED: { v: "warning", label: "Created" },
  PENDING: { v: "warning", label: "Pending" },
  CAPTURED: { v: "success", label: "Paid" },
  FAILED: { v: "destructive", label: "Failed" },
  EXPIRED: { v: "muted", label: "Expired" },
  PARTIALLY_REFUNDED: { v: "secondary", label: "Part refunded" },
  REFUNDED: { v: "muted", label: "Refunded" },
};

export function PaymentStatusBadge({ status }: { status: PaymentState }) {
  const s = payVariant[status];
  return <Badge variant={s.v}>{s.label}</Badge>;
}

export function SessionStatusBadge({ status }: { status: SessionState }) {
  const map = {
    OPEN: { v: "success" as const, label: "Open" },
    CLOSING: { v: "warning" as const, label: "Closing" },
    CLOSED: { v: "muted" as const, label: "Closed" },
  };
  const s = map[status];
  return <Badge variant={s.v}>{s.label}</Badge>;
}

export function BillStatusBadge({ status }: { status: BillState }) {
  const map = {
    OPEN: { v: "warning" as const, label: "Open" },
    PAYMENT_PENDING: { v: "default" as const, label: "Payment pending" },
    SETTLED: { v: "success" as const, label: "Settled" },
    CLOSED: { v: "muted" as const, label: "Closed" },
  };
  const s = map[status];
  return <Badge variant={s.v}>{s.label}</Badge>;
}

export function RequestStatusBadge({ status }: { status: ServiceRequestStatus }) {
  const map = {
    OPEN: { v: "default" as const, label: "Open" },
    ACKNOWLEDGED: { v: "secondary" as const, label: "Acknowledged" },
    IN_PROGRESS: { v: "warning" as const, label: "In progress" },
    COMPLETED: { v: "success" as const, label: "Completed" },
    CANCELLED: { v: "muted" as const, label: "Cancelled" },
  };
  const s = map[status];
  return <Badge variant={s.v}>{s.label}</Badge>;
}

export function TenantStatusBadge({ status }: { status: TenantStatus }) {
  const map = {
    TRIAL: { v: "secondary" as const, label: "Trial" },
    ACTIVE: { v: "success" as const, label: "Active" },
    SUSPENDED: { v: "destructive" as const, label: "Suspended" },
    ARCHIVED: { v: "muted" as const, label: "Archived" },
  };
  const s = map[status];
  return <Badge variant={s.v}>{s.label}</Badge>;
}
