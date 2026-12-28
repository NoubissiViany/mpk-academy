import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured, getSupabaseEnv } from "@/lib/supabase/env";
import { classifySessionError } from "@/lib/supabase/session-error";
import type { Database } from "@/types/database";

export async function updateSession(request: NextRequest) {
  if (!isSupabaseConfigured()) return NextResponse.next({ request });

  const protectedPage = requiresSignIn(request.nextUrl.pathname);
  const destination = request.nextUrl.pathname + request.nextUrl.search;
  function forward() {
    const headers = new Headers(request.headers);
    // The database can reject a token even after getClaims succeeds.
    if (protectedPage) headers.set("x-mpk-learner-path", destination);
    return NextResponse.next({ request: { headers } });
  }
  let response = forward();
  const { url, publishableKey } = getSupabaseEnv();
  const supabase = createServerClient<Database>(url, publishableKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (cookiesToSet) => {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        );
        response = forward();
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });

  const { data, error } = await supabase.auth.getClaims();
  const sessionError = classifySessionError(error);
  // A 307 would replay a Server Action POST at /login. Let the action return
  // its own error so the learner can keep their work.
  if (
    protectedPage &&
    (request.method === "GET" || request.method === "HEAD") &&
    (sessionError || (!error && !data?.claims))
  ) {
    if (sessionError === "invalid_jwt")
      console.warn("Learner token rejected", { code: error?.code });
    const login = new URL("/login", request.url);
    login.searchParams.set("next", destination);
    const redirect = NextResponse.redirect(login);
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    redirect.headers.set("Cache-Control", "private, no-store");
    return redirect;
  }
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

// Learner areas only: /auth, /checkout, /beta, and /admin answer signed-out
// visitors themselves (callbacks, the account prompt, and a plain 404).
const learnerAreas = [
  "/email-preferences",
  "/dashboard",
  "/learn",
  "/practice",
  "/exam",
  "/progress",
  "/mistakes",
  "/weaknesses",
  "/profile",
  "/settings",
  "/speaking",
  "/writing",
];

export const requiresSignIn = (pathname: string) =>
  learnerAreas.some(
    (area) => pathname === area || pathname.startsWith(`${area}/`),
  );
