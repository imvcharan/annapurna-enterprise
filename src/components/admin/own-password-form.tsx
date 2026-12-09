"use client";

import { useActionState } from "react";
import { changeOwnAdminPassword } from "@/app/admin/account-actions";
import styles from "@/app/admin/admin.module.css";

export default function OwnPasswordForm() {
  const [state, formAction, pending] = useActionState(
    changeOwnAdminPassword,
    {},
  );

  return (
    <form action={formAction} className={styles.form}>
      <label>
        Current password
        <input
          autoComplete="current-password"
          name="currentPassword"
          required
          type="password"
        />
      </label>
      <label>
        New password
        <input
          autoComplete="new-password"
          minLength={12}
          maxLength={200}
          name="password"
          required
          type="password"
        />
      </label>
      <p className={styles.fieldHint}>
        Use at least 12 characters. Changing your password signs out all active
        sessions.
      </p>
      {state.error && (
        <p className={styles.error} role="alert">
          {state.error}
        </p>
      )}
      <button disabled={pending} type="submit">
        {pending ? "Updating..." : "Update password"}
      </button>
    </form>
  );
}
