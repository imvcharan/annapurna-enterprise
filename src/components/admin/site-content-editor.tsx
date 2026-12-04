"use client";

import { useActionState } from "react";
import { saveSiteContent } from "@/app/admin/actions";
import type { SiteContentFields } from "@/lib/site-content";
import styles from "@/app/admin/admin.module.css";

export default function SiteContentEditor({
  content,
}: {
  content: SiteContentFields;
}) {
  const [state, formAction, pending] = useActionState(saveSiteContent, {});

  return (
    <form action={formAction} className={styles.form}>
      <label>
        Hero eyebrow
        <input
          defaultValue={content.heroEyebrow}
          maxLength={120}
          name="heroEyebrow"
          required
        />
      </label>
      <label>
        Hero headline
        <input
          defaultValue={content.heroTitle}
          maxLength={180}
          name="heroTitle"
          required
        />
      </label>
      <label>
        Hero headline highlight
        <input
          defaultValue={content.heroTitleAccent}
          maxLength={180}
          name="heroTitleAccent"
          required
        />
      </label>
      <label>
        Hero description
        <textarea
          defaultValue={content.heroDescription}
          maxLength={500}
          name="heroDescription"
          required
          rows={4}
        />
      </label>
      {state.error && (
        <p className={styles.error} role="alert">
          {state.error}
        </p>
      )}
      {state.success && (
        <p className={styles.success} role="status">
          {state.success}
        </p>
      )}
      <button disabled={pending} type="submit">
        {pending ? "Saving..." : "Save homepage content"}
      </button>
    </form>
  );
}
