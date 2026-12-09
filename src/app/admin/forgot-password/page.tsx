import type { Metadata } from "next";
import Link from "next/link";
import ForgotPasswordForm from "@/components/admin/forgot-password-form";
import styles from "../admin.module.css";

export const metadata: Metadata = {
  title: "Reset admin password",
  robots: { index: false, follow: false },
};

export default function ForgotPasswordPage() {
  return (
    <main className={styles.loginPage}>
      <section className={styles.loginPanel}>
        <p className={styles.loginEyebrow}>Account recovery</p>
        <h1>Reset your password</h1>
        <p>
          Enter your admin email. If an active account matches, we’ll send a
          one-time reset link.
        </p>
        <ForgotPasswordForm />
        <p>
          <Link href="/admin/login">Return to sign in</Link>
        </p>
      </section>
    </main>
  );
}
