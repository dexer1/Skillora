import { AuthForm } from "@/components/auth/auth-form";
import { getMode } from "@/lib/config";

export const metadata = { title: "Verify email" };

export default function Page() {
  return <AuthForm initial="verify-email" enabled={getMode() === "supabase"} />;
}
