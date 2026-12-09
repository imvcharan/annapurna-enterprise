import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import ResetPasswordForm from "@/components/admin/reset-password-form";
import styles from "../admin.module.css";

export const metadata: Metadata = {
  title: "Set admin password",
  robots: { index: false, follow: false },
};

type ResetPasswordPageProps = {
  searchParams: Promise<{ token?: string | string[] }>;
};

async function ResetPasswordContent({
  searchParams,
}: ResetPasswordPageProps) {
  const params = await searchParams;
  const token = typeof params.token === "string" ? params.token : "";
  return <ResetPasswordForm token={token} />;
}

export default function ResetPasswordPage({
  searchParams,
}: ResetPasswordPageProps) {
  return (
    <main className={styles.loginPage}>
      <section className={styles.loginPanel}>
        <p className={styles.loginEyebrow}>Secure account access</p>
        <h1>Set a new password</h1>
        <p>
          Reset links can only be used once and expire after 30 minutes. New
          invitations expire after 24 hours.
        </p>
        <Suspense fallback={<p className={styles.fieldHint}>Checking your secure link…</p>}>
          <ResetPasswordContent searchParams={searchParams} />
        </Suspense>
        <p>
          <Link href="/admin/login">Return to sign in</Link>
        </p>
      </section>
    </main>
  );
}
