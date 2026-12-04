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
        <h1>Superadmin sign in</h1>
        <p>Sign in to manage website inquiries and homepage content.</p>
        <AdminLoginForm />
        <p>
          <Link href="/">Return to the public website</Link>
        </p>
      </section>
    </main>
  );
}
