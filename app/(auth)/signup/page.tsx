import { AuthForm } from "@/components/auth/auth-form";
import { getMode } from "@/lib/config";

export const metadata = { title: "Sign up" };

export default function Page() {
  return <AuthForm initial="signup" enabled={getMode() === "supabase"} />;
}
