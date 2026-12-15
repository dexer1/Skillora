import { NextResponse, type NextRequest } from "next/server";
import { getMode } from "@/lib/config";
import { isAuthCookie, sessionClient } from "@/lib/supabase/server";

// Refresh before rendering. Protected pages and mutations verify the user independently.
export async function proxy(request: NextRequest) {
  if (getMode() !== "supabase" || !request.cookies.getAll().some(c => isAuthCookie(c.name))) {
    return NextResponse.next();
  }

  let response = NextResponse.next({ request });
  const client = sessionClient({
    getAll: () => request.cookies.getAll(),
    setAll(changes, headers) {
      for (const { name, value } of changes) request.cookies.set(name, value);
      response = NextResponse.next({ request });
      for (const { name, value, options } of changes) response.cookies.set(name, value, options);
      for (const [key, value] of Object.entries(headers)) response.headers.set(key, value);
    },
  });
  try {
    await client.auth.getClaims();
  } catch {
    // Corrupt session data must not prevent access to public pages or login.
    const stale = request.cookies.getAll().filter(c => isAuthCookie(c.name));
    for (const { name } of stale) request.cookies.delete(name);
    response = NextResponse.next({ request });
    for (const { name } of stale) response.cookies.delete(name);
  }
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = {
  matcher: ["/((?!_next/|demo/|favicon.ico|icon.svg).*)"],
};
