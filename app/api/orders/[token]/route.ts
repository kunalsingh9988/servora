import { NextResponse } from "next/server";
import { orderByPublicToken } from "@/server/guest";

/** Guest order tracking poll — the public token is the capability. */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ token: string }> },
) {
  const { token } = await params;
  const order = await orderByPublicToken(token);
  if (!order) return NextResponse.json({ ok: false }, { status: 404 });
  return NextResponse.json({
    ok: true,
    order: {
      number: order.number,
      status: order.status,
      paymentStatus: order.paymentStatus,
      items: order.items,
      subtotalPaise: order.subtotalPaise,
      taxPaise: order.taxPaise,
      totalPaise: order.totalPaise,
      placedAt: order.placedAt,
      pointLabel: order.pointLabel,
    },
  });
}
