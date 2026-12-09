"use client";

import { useActionState } from "react";
import { completeAdminPasswordReset } from "@/app/admin/account-actions";
import styles from "@/app/admin/admin.module.css";

export default function ResetPasswordForm({ token }: { token: string }) {
  const [state, formAction, pending] = useActionState(
    completeAdminPasswordReset,
    {},
  );

  return (
    <form action={formAction} className={styles.form}>
      <input name="token" type="hidden" value={token} />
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
        Use at least 12 characters. Passwords are never visible to other admins.
      </p>
      {state.error && (
        <p className={styles.error} role="alert">
          {state.error}
        </p>
      )}
      {state.success && (
        <p className={styles.success} role="status">
          {state.success}
        </p>
      )}
      <button disabled={pending || !token} type="submit">
        {pending ? "Updating password..." : "Set new password"}
      </button>
    </form>
  );
}
