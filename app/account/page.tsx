import { BadgeCheck, LogOut } from "lucide-react";
import { redirect } from "next/navigation";
import { getVerifiedIdentity, getViewer } from "@/lib/auth/session";
import { logout } from "@/lib/auth/actions";
import { ProfileForm } from "./profile-form";
import styles from "@/components/auth/auth.module.css";

export const metadata = { title: "My account", robots: { index: false, follow: false } };

export default async function AccountPage() {
  if (!(await getVerifiedIdentity())) redirect("/login");
  const viewer = await getViewer();
  return (
    <div className="page-wrap">
      <div className={styles.profile}>
        <h1>My account</h1>
        {viewer ? (
          <section className={styles.card} aria-label="Profile">
            <div className={styles.identity}>
              <div className={styles.symbol} aria-hidden>{Array.from(viewer.displayName)[0].toUpperCase()}</div>
              <div className="min-w-0">
                <h2>{viewer.displayName}</h2>
                <p className="mt-1 text-secondary">{viewer.email}</p>
              </div>
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-2 text-xs font-medium">
              <span className="mr-2 inline-flex items-center gap-1.5 text-(--success)">
                <BadgeCheck size={16} />Verified email
              </span>
              {viewer.roles.map(role => <span key={role} className="rounded-full bg-elevated px-3 py-1 capitalize">{role}</span>)}
            </div>
            <ProfileForm name={viewer.displayName} />
          </section>
        ) : (
          <p className={styles.message} role="alert">We couldn’t load your account. Refresh the page or log out and try again.</p>
        )}
        <form className="mt-6" action={logout}>
          <button className="btn"><LogOut size={17} />Log out</button>
        </form>
      </div>
    </div>
  );
}
