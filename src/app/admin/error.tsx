"use client";

import Link from "next/link";
import { useEffect } from "react";
import styles from "./admin.module.css";

type AdminErrorProps = {
  error: Error & { digest?: string };
  retry: () => void;
};

export default function AdminError({ error, retry }: AdminErrorProps) {
  useEffect(() => {
    console.error("Admin area failed to render.", error);
  }, [error]);

  return (
    <main className={styles.loginPage}>
      <section className={styles.loginPanel}>
        <p className={styles.loginEyebrow}>Annapurna CMS</p>
        <h1>Dashboard unavailable</h1>
        <p>
          We couldn’t load the secure dashboard. Try again, or return to sign
          in.
        </p>
        {error.digest && (
          <p className={styles.fieldHint}>Error reference: {error.digest}</p>
        )}
        <button
          className={styles.secondaryButton}
          onClick={() => retry()}
          type="button"
        >
          Try again
        </button>
        <p>
          <Link href="/admin/login">Return to sign in</Link>
        </p>
      </section>
    </main>
  );
}
