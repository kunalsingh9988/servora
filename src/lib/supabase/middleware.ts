import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Refreshes the auth session cookie on every request and gates staff
 * surfaces: /merchant, /kitchen, /staff, /admin require a signed-in user.
 */
export async function updateSession(request: NextRequest) {
  // Auth email links carry a PKCE code. If config ever lands them anywhere
  // other than the callback (e.g. Site URL fallback to the homepage),
  // forward to the exchange route instead of dropping the session.
  const code = request.nextUrl.searchParams.get("code");
  if (code && !request.nextUrl.pathname.startsWith("/auth/callback")) {
    const target = request.nextUrl.clone();
    target.pathname = "/auth/callback";
    return NextResponse.redirect(target);
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // Refreshing the session is the ONLY reason to touch the network here,
  // and it's pointless while the access token is still valid. getSession
  // parses cookies locally (free); the expensive getUser roundtrip only
  // runs when the token is expired or about to be — roughly once an hour
  // per user instead of on every single request.
  const {
    data: { session },
  } = await supabase.auth.getSession();
  const expiresAt = session?.expires_at ?? 0;
  const nowSeconds = Math.floor(Date.now() / 1000);
  if (!session || expiresAt < nowSeconds + 60) {
    await supabase.auth.getUser();
  }

  return response;
}
