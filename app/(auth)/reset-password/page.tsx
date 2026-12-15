import { AuthForm } from "@/components/auth/auth-form";
import { getMode } from "@/lib/config";

export const metadata = { title: "Reset password" };

export default function Page() {
  return <AuthForm initial="reset-password" enabled={getMode() === "supabase"} />;
}
