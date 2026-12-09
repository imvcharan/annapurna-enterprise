"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { getNewInquiryAlerts } from "@/app/admin/dashboard-actions";
import styles from "@/app/admin/admin.module.css";

type InquiryAlert = {
  id: string;
  name: string;
  subject: string;
  createdAt: string;
};

export default function AdminNotifications({
  initialSince,
}: {
  initialSince: string;
}) {
  const [alerts, setAlerts] = useState<InquiryAlert[]>([]);
  const [error, setError] = useState(false);
  const cursor = useRef(initialSince);

  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout>;

    async function poll() {
      try {
        const freshAlerts = await getNewInquiryAlerts(cursor.current);
        if (active) {
          setError(false);
          if (freshAlerts.length > 0) {
            setAlerts((current) => [...freshAlerts, ...current].slice(0, 5));
            cursor.current =
              freshAlerts[freshAlerts.length - 1].createdAt;
          } else {
            cursor.current = new Date().toISOString();
          }
        }
      } catch {
        if (active) {
          setError(true);
        }
      } finally {
        if (active) {
          timer = setTimeout(poll, 10_000);
        }
      }
    }

    timer = setTimeout(poll, 10_000);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, []);

  return (
    <div className={styles.notificationArea}>
      {error && (
        <p className={styles.notificationError} role="status">
          Inquiry alerts are temporarily unavailable. The dashboard can still be
          refreshed manually.
        </p>
      )}
      {alerts.length > 0 && (
        <aside className={styles.notificationPanel} aria-live="polite">
          <div className={styles.notificationHeading}>
            <span className={styles.notificationDot} aria-hidden="true" />
            <strong>New inquiry received</strong>
            <button
              aria-label="Dismiss new inquiry alerts"
              onClick={() => setAlerts([])}
              type="button"
            >
              Dismiss
            </button>
          </div>
          <ul>
            {alerts.map((alert) => (
              <li key={alert.id}>
                <span>
                  <strong>{alert.name}</strong> · {alert.subject}
                </span>
                <time dateTime={alert.createdAt}>
                  {new Date(alert.createdAt).toLocaleTimeString("en-IN", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </time>
              </li>
            ))}
          </ul>
          <Link href="#inquiries">View inquiries</Link>
        </aside>
      )}
    </div>
  );
}
