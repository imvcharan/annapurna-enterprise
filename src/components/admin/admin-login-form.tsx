"use client";

import { useActionState } from "react";
import { useState } from "react";
import { loginAdmin } from "@/app/admin/actions";
import styles from "@/app/admin/admin.module.css";

export default function AdminLoginForm() {
  const [state, formAction, pending] = useActionState(loginAdmin, {});
  const [email, setEmail] = useState("");

  return (
    <form action={formAction} className={styles.form}>
      <label>
        Email
        <input
          autoComplete="username"
          name="email"
          onChange={(event) => setEmail(event.target.value)}
          required
          type="email"
          value={email}
        />
      </label>
      <label>
        Password
        <input
          autoComplete="current-password"
          name="password"
          required
          type="password"
        />
      </label>
      {state.error && (
        <p className={styles.error} role="alert">
          {state.error}
        </p>
      )}
      <button disabled={pending} type="submit">
        {pending ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}
