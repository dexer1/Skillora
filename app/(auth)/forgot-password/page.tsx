import { AuthForm } from "@/components/auth/auth-form";
import { getMode } from "@/lib/config";

export const metadata = { title: "Forgot password" };

export default function Page() {
  return <AuthForm initial="forgot-password" enabled={getMode() === "supabase"} />;
}
