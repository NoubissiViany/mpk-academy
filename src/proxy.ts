import { NextResponse, type NextRequest } from "next/server";
import { pathLocale } from "@/i18n/public-path";
import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  const lang = pathLocale(request.nextUrl.pathname);
  if (lang) {
    const headers = new Headers(request.headers);
    headers.set("x-mpk-locale", lang);
    return NextResponse.next({ request: { headers } });
  }
  return updateSession(request);
}

// Refresh the Supabase session only where Server Components read it. Marketing
// pages, the guest diagnostic, and the Stripe webhook skip the Supabase auth
// round trip, which matters on the free plans' invocation and egress budgets.
export const config = {
  matcher: [
    "/en/:path*",
    "/fr/:path*",
    "/themes/en",
    "/themes/fr",
    "/email-preferences",
    "/dashboard/:path*",
    "/learn/:path*",
    "/practice/:path*",
    "/exam/:path*",
    "/progress/:path*",
    "/mistakes/:path*",
    "/weaknesses/:path*",
    "/profile/:path*",
    "/settings/:path*",
    "/speaking/:path*",
    "/writing/:path*",
    "/beta/:path*",
    "/admin/:path*",
    "/auth/:path*",
    "/checkout/:path*",
  ],
};
