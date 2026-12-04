"use client";

import { useActionState } from "react";
import { submitInquiry } from "@/app/actions";
import styles from "./inquiry-form.module.css";

type InquiryFormProps = {
  quote?: boolean;
};

export default function InquiryForm({ quote = false }: InquiryFormProps) {
  const action = submitInquiry.bind(null, quote);
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <form className={styles.form} action={formAction}>
      <div className={styles.formHeading}>
        <p>{quote ? "Start a quote" : "Send us a message"}</p>
        <h3>{quote ? "Tell us what you need." : "How can we help?"}</h3>
      </div>
      <div className={styles.fieldGrid}>
        <label>
          <span>Name *</span>
          <input autoComplete="name" name="name" required />
        </label>
        <label>
          <span>Email *</span>
          <input
            autoComplete="email"
            name="email"
            required
            type="email"
          />
        </label>
        <label>
          <span>Phone</span>
          <input autoComplete="tel" name="phone" type="tel" />
        </label>
        <label>
          <span>{quote ? "Product or service *" : "Subject *"}</span>
          <input
            name={quote ? "requirement" : "subject"}
            required
            placeholder={quote ? "e.g. relief kits, logistics..." : ""}
          />
        </label>
        {quote && (
          <label>
            <span>Quantity or delivery location</span>
            <input name="subject" placeholder="Optional" />
          </label>
        )}
        <label className={styles.messageField}>
          <span>{quote ? "Tell us about your requirement *" : "Message *"}</span>
          <textarea
            name="message"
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
          Your details are sent securely to the Annapurna Enterprises team.
        </p>
        <button disabled={pending} type="submit">
          {pending
            ? "Sending..."
            : quote
              ? "Send my quote request"
              : "Send my message"}
          <span aria-hidden="true">↗</span>
        </button>
      </div>
    </form>
  );
}
