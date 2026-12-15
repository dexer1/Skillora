import { redirect } from "next/navigation";
import { getVerifiedIdentity } from "@/lib/auth/session";
import styles from "@/components/auth/auth.module.css";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  if (await getVerifiedIdentity()) redirect("/account");
  return <div className={`page-wrap ${styles.wrap}`}>{children}</div>;
}
