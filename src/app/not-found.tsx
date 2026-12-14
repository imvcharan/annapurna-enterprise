import Link from "next/link";
import styles from "./site-status.module.css";

export default function NotFound() {
  return (
    <main className={styles.page} id="main-content">
      <section className={styles.content}>
        <p className={styles.eyebrow}>404 · Page not found</p>
        <h1 className={styles.title}>We couldn’t find that page.</h1>
        <p className={styles.description}>
          The link may be outdated, or the page may have moved. Explore our
          stories or return to the homepage.
        </p>
        <div className={styles.actions}>
          <Link className={styles.primaryAction} href="/">
            Go to homepage
          </Link>
          <Link className={styles.secondaryAction} href="/stories">
            Read our stories
          </Link>
        </div>
      </section>
    </main>
  );
}
