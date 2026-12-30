import { NextResponse, type NextRequest } from "next/server";
import { refreshSession } from "@/lib/supabase/refreshSession";

/** Pages that work without logging in. Every other page needs a session. */
const PUBLIC_PAGES = ["/login", "/set-password", "/p"];

const isPublic = (path: string) =>
  PUBLIC_PAGES.some((page) => path === page || path.startsWith(`${page}/`));

/** Next.js 16's name for middleware. A first gate only: pages and API routes check the role themselves. */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const { response, state } = await refreshSession(request);

  // API routes answer with their own 401, because a redirect would confuse the page calling them.
  if (state !== "signed-out" || isPublic(pathname) || pathname.startsWith("/api/")) return response;

  const login = new URL("/login", request.url);
  if (pathname !== "/") login.searchParams.set("next", pathname + search);
  const redirect = NextResponse.redirect(login);
  response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
  return redirect;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
