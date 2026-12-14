"use client";

import { useActionState } from "react";
import { useState } from "react";
import { requestPasswordReset } from "@/app/admin/account-actions";
import styles from "@/app/admin/admin.module.css";

export default function ForgotPasswordForm() {
  const [state, formAction, pending] = useActionState(requestPasswordReset, {});
  const [email, setEmail] = useState("");

  return (
    <form action={formAction} className={styles.form}>
      <label>
        Admin email
        <input
          autoComplete="email"
          name="email"
          onChange={(event) => setEmail(event.target.value)}
          required
          type="email"
          value={email}
        />
      </label>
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
      <button disabled={pending} type="submit">
        {pending ? "Sending request..." : "Send reset link"}
      </button>
    </form>
  );
}
