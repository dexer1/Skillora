import { AuthForm } from "@/components/auth/auth-form";
import { getMode } from "@/lib/config";

export const metadata = { title: "Log in" };

export default async function Page({ searchParams }: { searchParams: Promise<{ reset?: string }> }) {
  const { reset } = await searchParams;
  const status = reset === "success" || reset === "check-sessions" ? reset : undefined;
  return <AuthForm initial="login" enabled={getMode() === "supabase"} reset={status} />;
}
