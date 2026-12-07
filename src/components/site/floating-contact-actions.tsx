import styles from "./floating-contact-actions.module.css";

const phoneNumber = "+917278210669";
const whatsappNumber = "917278210669";

function ContactLinks() {
  return (
    <>
      <a
        className={`${styles.action} ${styles.whatsapp}`}
        href={`https://wa.me/${whatsappNumber}?text=Hello%20Annapurna%20Enterprises`}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat with Annapurna Enterprises on WhatsApp"
      >
        <svg
          aria-hidden="true"
          fill="none"
          viewBox="0 0 24 24"
          className={styles.icon}
        >
          <path d="M20.2 11.8a8.3 8.3 0 0 1-12.3 7.3L3 20.3l1.3-4.7a8.3 8.3 0 1 1 15.9-3.8Z" />
          <path d="M8.7 7.8c.2-.4.4-.5.7-.5h.5c.2 0 .4.1.5.4l.7 1.7c.1.2 0 .4-.1.6l-.5.6c-.2.2-.2.4-.1.6.5 1 1.3 1.8 2.3 2.3.2.1.4.1.6-.1l.6-.7c.2-.2.4-.2.6-.1l1.7.8c.2.1.3.3.3.5 0 .4-.2 1.1-.7 1.5-.5.4-1.1.6-1.8.4-1-.2-2.2-.8-3.5-1.9-1.1-.9-1.9-2.1-2.3-3.1-.4-1-.1-2 .4-2.6Z" />
        </svg>
        <span className={styles.label}>WhatsApp</span>
      </a>
      <a
        className={`${styles.action} ${styles.call}`}
        href={`tel:${phoneNumber}`}
        aria-label="Call Annapurna Enterprises"
      >
        <svg
          aria-hidden="true"
          fill="none"
          viewBox="0 0 24 24"
          className={styles.icon}
        >
          <path d="M7.4 3.5h2.8l1.4 4.4-2.2 1.5a13.6 13.6 0 0 0 5.2 5.2l1.5-2.2 4.4 1.4v2.8c0 1.1-.9 2-2 2C10 18.6 5.4 14 5.4 8.5c0-1.1.9-2 2-2Z" />
        </svg>
        <span className={styles.label}>Call us</span>
      </a>
    </>
  );
}

export default function FloatingContactActions() {
  return (
    <aside className={styles.actions} aria-label="Contact Annapurna Enterprises">
      <div className={styles.desktopActions}>
        <ContactLinks />
      </div>
      <details className={styles.mobileMenu}>
        <summary
          className={styles.mobileToggle}
          aria-label="Toggle quick contact options"
          title="Contact options"
        >
          <svg
            aria-hidden="true"
            fill="none"
            viewBox="0 0 24 24"
            className={styles.icon}
          >
            <path d="M20 11.5a7.5 7.5 0 0 1-11.2 6.5L4 19l1.2-4.1A7.5 7.5 0 1 1 20 11.5Z" />
            <path d="M12 8.5v6M9 11.5h6" />
          </svg>
        </summary>
        <div className={styles.mobileLinks}>
          <ContactLinks />
        </div>
      </details>
    </aside>
  );
}
