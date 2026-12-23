import { NextResponse } from "next/server";
import { resolvePointByToken } from "@/server/guest";
import { resolveQrToken as resolveDemoToken } from "@/server/demo";
import { DEMO_QR_TOKEN } from "@/lib/constants";

/**
 * QR entrypoint. Real workspace codes resolve against the database and set
 * the table session cookies; the sample-café code keeps the fixture demo
 * alive. Unknown or revoked codes land on an explanatory page.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ token: string }> },
) {
  const { token } = await params;
  const base = new URL(request.url).origin;

  // sample café demo tokens keep the fixture flow
  if (token.startsWith("svqr") || token === DEMO_QR_TOKEN) {
    const demo = resolveDemoToken(token);
    if (demo.ok) return NextResponse.redirect(`${base}/menu`);
    return NextResponse.redirect(`${base}/q/invalid?reason=unknown`);
  }

  const point = await resolvePointByToken(token);
  if (!point) return NextResponse.redirect(`${base}/q/invalid?reason=revoked`);

  const res = NextResponse.redirect(`${base}/menu`);
  const opts = { path: "/", maxAge: 60 * 60 * 4, sameSite: "lax" as const };
  res.cookies.set("sv_point", point.pointId, opts);
  res.cookies.set("sv_table", point.pointLabel, opts);
  res.cookies.set("sv_outlet", point.outletName, opts);
  return res;
}
