import type { Metadata } from "next";
import Link from "next/link";
import AdminLoginForm from "@/components/admin/admin-login-form";
import styles from "../admin.module.css";

export const metadata: Metadata = {
  title: "Admin sign in",
  alternates: {
    canonical: "/admin/login",
  },
};

export default function AdminLoginPage() {
  return (
    <main className={styles.loginPage}>
      <section className={styles.loginPanel}>
        <p className={styles.loginEyebrow}>Annapurna CMS</p>
        <h1>Admin sign in</h1>
        <p>Secure access to the website content and operations dashboard.</p>
        <AdminLoginForm />
        <p>
          <Link href="/admin/forgot-password">Forgot your password?</Link>
        </p>
        <p>
          <Link href="/">Return to the public website</Link>
        </p>
      </section>
    </main>
  );
}
