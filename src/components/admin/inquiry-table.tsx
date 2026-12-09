"use client";

import { useState } from "react";
import { useActionState } from "react";
import { updateInquiryStatus } from "@/app/admin/actions";
import styles from "@/app/admin/admin.module.css";

export type AdminInquiry = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  details: string | null;
  message: string;
  type: "GENERAL" | "QUOTE";
  status: "NEW" | "IN_PROGRESS" | "RESOLVED";
  createdAt: string;
};

function InquiryStatusForm({
  inquiry,
}: {
  inquiry: AdminInquiry;
}) {
  const [state, formAction, pending] = useActionState(updateInquiryStatus, {});

  return (
    <form action={formAction} className={styles.statusForm}>
      <input name="id" type="hidden" value={inquiry.id} />
      <select
        aria-label={`Status for ${inquiry.name}'s inquiry`}
        defaultValue={inquiry.status}
        name="status"
      >
        <option value="NEW">New</option>
        <option value="IN_PROGRESS">In progress</option>
        <option value="RESOLVED">Resolved</option>
      </select>
      <button disabled={pending} type="submit">
        {pending ? "Saving" : "Update"}
      </button>
      {state.error && (
        <span className={styles.inlineError} role="alert">
          {state.error}
        </span>
      )}
      {state.success && (
        <span className={styles.inlineSuccess} role="status">
          {state.success}
        </span>
      )}
    </form>
  );
}

export default function InquiryTable({
  inquiries,
}: {
  inquiries: AdminInquiry[];
}) {
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLowerCase();
  const filtered = inquiries.filter((inquiry) =>
    [
      inquiry.name,
      inquiry.email,
      inquiry.subject,
      inquiry.message,
      inquiry.type,
      inquiry.status,
    ]
      .join(" ")
      .toLowerCase()
      .includes(normalizedQuery),
  );

  return (
    <div>
      <div className={styles.tableTools}>
        <label className={styles.searchField}>
          <span className={styles.srOnly}>Search inquiries</span>
          <svg aria-hidden="true" fill="none" viewBox="0 0 20 20">
            <circle cx="8.5" cy="8.5" r="5.5" />
            <path d="m13 13 4 4" />
          </svg>
          <input
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search name, email or request..."
            type="search"
            value={query}
          />
        </label>
        <span>
          Showing {filtered.length} of {inquiries.length}
        </span>
      </div>

      {filtered.length === 0 ? (
        <p className={styles.emptyState}>
          {inquiries.length === 0
            ? "No inquiries have arrived yet."
            : "No inquiries match your search."}
        </p>
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">Contact</th>
                <th scope="col">Request</th>
                <th scope="col">Message</th>
                <th scope="col">Received</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((inquiry) => (
                <tr key={inquiry.id}>
                  <td>
                    <strong>{inquiry.name}</strong>
                    <a href={`mailto:${inquiry.email}`}>{inquiry.email}</a>
                    {inquiry.phone && (
                      <a href={`tel:${inquiry.phone}`}>{inquiry.phone}</a>
                    )}
                  </td>
                  <td>
                    <span
                      className={styles.typeBadge}
                      data-type={inquiry.type.toLowerCase()}
                    >
                      {inquiry.type === "QUOTE" ? "Product quote" : "General"}
                    </span>
                    <strong>{inquiry.subject}</strong>
                    {inquiry.details && <span>{inquiry.details}</span>}
                  </td>
                  <td className={styles.messageCell}>{inquiry.message}</td>
                  <td>
                    <time dateTime={inquiry.createdAt}>
                      {new Date(inquiry.createdAt).toLocaleString("en-IN", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </time>
                  </td>
                  <td>
                    <InquiryStatusForm inquiry={inquiry} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
