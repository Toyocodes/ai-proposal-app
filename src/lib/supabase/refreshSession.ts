import { createServerClient } from "@supabase/ssr";
import { isAuthRetryableFetchError } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { requireEnv } from "@/lib/env/requireEnv";
import { sessionCookieOptions } from "./cookieOptions";

type SessionState = "signed-in" | "signed-out" | "unknown";

/** Renews an expiring session and passes the new cookies to both the page and the browser. */
export async function refreshSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(requireEnv("SUPABASE_URL"), requireEnv("SUPABASE_PUBLISHABLE_KEY"), {
    cookieOptions: sessionCookieOptions,
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (cookiesToSet, headers) => {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers).forEach(([key, value]) => response.headers.set(key, value));
      },
    },
  });

  const { data, error } = await supabase.auth.getClaims();
  let state: SessionState = data?.claims ? "signed-in" : "signed-out";
  // Supabase being unreachable doesn't mean the person is logged out.
  if (error && isAuthRetryableFetchError(error)) state = "unknown";

  return { response, state };
}
