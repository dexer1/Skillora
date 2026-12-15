import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getMode } from "@/lib/config";
import { getSessionClient, isAuthCookie } from "@/lib/supabase/server";
import { isRole, type Role } from "./validation";

export type Viewer = { id: string; email: string; displayName: string; roles: Role[] };

export const getVerifiedIdentity = cache(async () => {
  if (getMode() !== "supabase" || !(await cookies()).getAll().some(c => isAuthCookie(c.name))) return null;
  const client = await getSessionClient();
  const { data: { user }, error } = await client.auth.getUser();
  if (error || !user?.email_confirmed_at || !user.email) return null;
  return { id: user.id, email: user.email };
});

export const getViewer = cache(async (): Promise<Viewer | null> => {
  const user = await getVerifiedIdentity();
  if (!user) return null;
  const client = await getSessionClient();

  const [profile, memberships] = await Promise.all([
    client.from("profiles").select("display_name").eq("id", user.id).abortSignal(AbortSignal.timeout(8000)).single(),
    client.from("user_roles").select("role").eq("user_id", user.id).abortSignal(AbortSignal.timeout(8000)),
  ]);
  const roles = memberships.data?.map(row => row.role).filter(isRole) ?? [];
  if (profile.error || memberships.error || !profile.data?.display_name || !roles.length) return null;
  return { id: user.id, email: user.email, displayName: profile.data.display_name, roles };
});

export async function requireViewer() {
  const viewer = await getViewer();
  if (!viewer) redirect("/account");
  return viewer;
}
