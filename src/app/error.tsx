"use client";

import Link from "next/link";
import { useEffect } from "react";
import styles from "./site-status.module.css";

export default function ErrorPage({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error("Public page failed to render.", error);
  }, [error]);

  return (
    <main className={styles.page} id="main-content">
      <section className={styles.content}>
        <p className={styles.eyebrow}>Annapurna Enterprises</p>
        <h1 className={styles.title}>This page is temporarily unavailable.</h1>
        <p className={styles.description}>
          Please try again. If the problem continues, return to the homepage or
          contact our team.
        </p>
        {error.digest && (
          <p className={styles.reference}>Reference: {error.digest}</p>
        )}
        <div className={styles.actions}>
          <button
            className={styles.primaryAction}
            onClick={() => retry()}
            type="button"
          >
            Try again
          </button>
          <Link className={styles.secondaryAction} href="/">
            Go to homepage
          </Link>
          <Link className={styles.secondaryAction} href="/contact">
            Contact us
          </Link>
        </div>
      </section>
    </main>
  );
}
