import "server-only";
import { createServerClient, type CookieMethodsServer } from "@supabase/ssr";
import { cookies } from "next/headers";
import { supabaseConfig } from "@/lib/config";

export const cookieName = "skillora-auth";
export const isAuthCookie = (name: string) => name === cookieName || name.startsWith(cookieName + ".");

export function sessionClient(store: CookieMethodsServer) {
  const { url, key } = supabaseConfig();
  return createServerClient(url, key, {
    cookieOptions: {
      name: cookieName, path: "/", sameSite: "lax", httpOnly: true,
      secure: process.env.NODE_ENV === "production",
    },
    cookies: store,
  });
}

export async function getSessionClient(writable = false) {
  const store = await cookies();
  return sessionClient({
    getAll: () => store.getAll(),
    setAll(changes) {
      // The proxy persists refreshes for read-only Server Components.
      if (writable) for (const { name, value, options } of changes) store.set(name, value, options);
    },
  });
}
