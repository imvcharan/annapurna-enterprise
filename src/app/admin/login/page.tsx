import { Suspense } from "react";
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

type AdminLoginPageProps = {
  searchParams: Promise<{
    passwordChanged?: string | string[];
    passwordReset?: string | string[];
  }>;
};

async function LoginStatus({
  searchParams,
}: AdminLoginPageProps) {
  const params = await searchParams;
  if (params.passwordReset === "1") {
    return (
      <p className={styles.success} role="status">
        Your password was reset. Sign in with your new password.
      </p>
    );
  }
  if (params.passwordChanged === "1") {
    return (
      <p className={styles.success} role="status">
        Your password was updated. Sign in again with your new password.
      </p>
    );
  }
  return null;
}

export default function AdminLoginPage({ searchParams }: AdminLoginPageProps) {
  return (
    <main className={styles.loginPage}>
      <section className={styles.loginPanel}>
        <p className={styles.loginEyebrow}>Annapurna CMS</p>
        <h1>Admin sign in</h1>
        <Suspense fallback={null}>
          <LoginStatus searchParams={searchParams} />
        </Suspense>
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
