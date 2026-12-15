"use client";

import { useActionState } from "react";
import { updateProfile } from "@/lib/auth/actions";
import styles from "@/components/auth/auth.module.css";

export function ProfileForm({ name }: { name: string }) {
  const [state, submit, pending] = useActionState(updateProfile, {});
  return (
    <form action={submit}>
      <fieldset className={styles.fields} disabled={pending}>
        <label>Display name
          <input name="name" required autoComplete="nickname" maxLength={80} defaultValue={state.saved || name} />
        </label>
        {state.error && <p className={styles.error} role="alert">{state.error}</p>}
        {state.saved && <p className="text-(--success)" role="status">Profile saved.</p>}
        <button className="btn btn-primary">{pending ? "Saving…" : "Save changes"}</button>
      </fieldset>
    </form>
  );
}
