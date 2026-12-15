import { AuthForm } from "@/components/auth/auth-form";
import { getMode } from "@/lib/config";

export const metadata = { title: "Log in" };

export default async function Page({ searchParams }: { searchParams: Promise<{ reset?: string }> }) {
  return <AuthForm initial="login" enabled={getMode() === "supabase"} reset={(await searchParams).reset === "success"} />;
}
