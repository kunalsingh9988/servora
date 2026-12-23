import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { placeOrder, type OrderLineInput } from "@/server/guest";

export async function POST(request: Request) {
  let body: { lines?: OrderLineInput[]; guestName?: string; paymentMethod?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request" }, { status: 400 });
  }

  const jar = await cookies();
  const pointId = jar.get("sv_point")?.value;
  if (!pointId)
    return NextResponse.json(
      { ok: false, error: "No table session — scan your table's QR code first" },
      { status: 401 },
    );

  if (!Array.isArray(body.lines) || body.lines.length === 0)
    return NextResponse.json({ ok: false, error: "Cart is empty" }, { status: 400 });

  const result = await placeOrder({
    pointId,
    lines: body.lines.slice(0, 50),
    guestName: body.guestName,
    paymentMethod: body.paymentMethod === "ONLINE" ? "ONLINE" : "COUNTER",
  });

  return NextResponse.json(result, { status: result.ok ? 200 : 422 });
}
