"use client";

import { useActionState } from "react";
import { submitInquiry } from "@/app/actions";
import styles from "./inquiry-form.module.css";

export default function InquiryForm() {
  const [state, formAction, pending] = useActionState(submitInquiry, {});

  return (
    <form className={styles.form} action={formAction}>
      <div className={styles.formHeading}>
        <p>Send us a message</p>
        <h3>How can we help?</h3>
      </div>
      <div className={styles.fieldGrid}>
        <label>
          <span>Name *</span>
          <input
            autoComplete="name"
            maxLength={120}
            minLength={2}
            name="name"
            required
          />
        </label>
        <label>
          <span>Email *</span>
          <input
            autoComplete="email"
            maxLength={254}
            name="email"
            required
            type="email"
          />
        </label>
        <label>
          <span>Phone</span>
          <input autoComplete="tel" maxLength={40} name="phone" type="tel" />
        </label>
        <label>
          <span>Subject *</span>
          <input
            minLength={2}
            name="subject"
            maxLength={160}
            required
            placeholder="e.g. product quote, CSR partnership, support..."
          />
        </label>
        <label className={styles.messageField}>
          <span>Message *</span>
          <textarea
            minLength={10}
            name="message"
            maxLength={5000}
            required
            rows={4}
            placeholder="Share a little about your program and timeline."
          />
        </label>
      </div>
      {state.error && (
        <p className={styles.formMessage} role="alert">
          {state.error}
        </p>
      )}
      {state.success && (
        <p className={styles.formMessage} role="status">
          {state.success}
        </p>
      )}
      <div className={styles.formFooter}>
        <p>
          Your message will be emailed to annapurnaenterprises1965@gmail.com.
        </p>
        <button disabled={pending} type="submit">
          {pending ? "Sending..." : "Send my message"}
          <span aria-hidden="true">↗</span>
        </button>
      </div>
    </form>
  );
}
