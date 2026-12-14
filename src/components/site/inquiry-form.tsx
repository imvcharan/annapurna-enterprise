"use client";

import { useActionState, useCallback, useState } from "react";
import { submitInquiry } from "@/app/actions";
import type { FormState } from "@/lib/form-state";
import styles from "./inquiry-form.module.css";

export default function InquiryForm() {
  const [values, setValues] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });
  const [submissionKey, setSubmissionKey] = useState("");

  const action = useCallback(
    async (previousState: FormState, formData: FormData) => {
      const result = await submitInquiry(previousState, formData);
      if (result.success) {
        setValues({ name: "", email: "", phone: "", subject: "", message: "" });
        setSubmissionKey(crypto.randomUUID());
      } else if (result.submissionKey) {
        setSubmissionKey(result.submissionKey);
      }
      return result;
    },
    [],
  );
  const [state, formAction, pending] = useActionState(action, {});

  function updateValue(field: keyof typeof values, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  return (
    <form className={styles.form} action={formAction}>
      <input name="submissionKey" type="hidden" value={submissionKey} />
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
            onChange={(event) => updateValue("name", event.target.value)}
            required
            value={values.name}
          />
        </label>
        <label>
          <span>Email *</span>
          <input
            autoComplete="email"
            maxLength={254}
            name="email"
            onChange={(event) => updateValue("email", event.target.value)}
            required
            type="email"
            value={values.email}
          />
        </label>
        <label>
          <span>Phone</span>
          <input
            autoComplete="tel"
            maxLength={40}
            name="phone"
            onChange={(event) => updateValue("phone", event.target.value)}
            type="tel"
            value={values.phone}
          />
        </label>
        <label>
          <span>Subject *</span>
          <input
            minLength={2}
            name="subject"
            maxLength={160}
            onChange={(event) => updateValue("subject", event.target.value)}
            required
            placeholder="e.g. product quote, CSR partnership, support..."
            value={values.subject}
          />
        </label>
        <label className={styles.messageField}>
          <span>Message *</span>
          <textarea
            minLength={10}
            name="message"
            maxLength={5000}
            required
            onChange={(event) => updateValue("message", event.target.value)}
            rows={4}
            placeholder="Share a little about your program and timeline."
            value={values.message}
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
