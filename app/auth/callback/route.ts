import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";

/**
 * Auth email links (confirm signup, magic link, password recovery) land
 * here with a PKCE `code`. Exchanging it establishes the session cookies,
 * then the user continues to the right surface.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const next = url.searchParams.get("next");
  const type = url.searchParams.get("type");
  const origin = url.origin;

  if (code) {
    const supabase = await createServerSupabase();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      const target =
        type === "recovery"
          ? "/reset-password"
          : next?.startsWith("/")
            ? next
            : "/merchant/onboarding";
      return NextResponse.redirect(`${origin}${target}`);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=link-expired`);
}
