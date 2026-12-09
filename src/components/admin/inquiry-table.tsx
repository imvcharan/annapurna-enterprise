"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import {
  deleteInquiry,
  updateInquiry,
  updateInquiryStatus,
} from "@/app/admin/actions";
import type { FormState } from "@/lib/form-state";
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

function InquiryStatusForm({ inquiry }: { inquiry: AdminInquiry }) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(
    updateInquiryStatus,
    {},
  );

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

function InquiryEditForm({
  inquiry,
  onCancel,
}: {
  inquiry: AdminInquiry;
  onCancel: () => void;
}) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(
    updateInquiry,
    {},
  );

  return (
    <form action={formAction} className={styles.inquiryEditForm}>
      <input name="id" type="hidden" value={inquiry.id} />
      <div className={styles.inquiryEditGrid}>
        <label className={styles.jsonField}>
          <span>Name</span>
          <input defaultValue={inquiry.name} maxLength={160} name="name" required />
        </label>
        <label className={styles.jsonField}>
          <span>Email</span>
          <input
            defaultValue={inquiry.email}
            maxLength={254}
            name="email"
            required
            type="email"
          />
        </label>
        <label className={styles.jsonField}>
          <span>Phone</span>
          <input defaultValue={inquiry.phone ?? ""} maxLength={80} name="phone" />
        </label>
        <label className={styles.jsonField}>
          <span>Request type</span>
          <select defaultValue={inquiry.type} name="type">
            <option value="GENERAL">General</option>
            <option value="QUOTE">Product quote</option>
          </select>
        </label>
        <label className={styles.jsonField}>
          <span>Subject</span>
          <input
            defaultValue={inquiry.subject}
            maxLength={180}
            name="subject"
            required
          />
        </label>
        <label className={styles.jsonField}>
          <span>Product or program details</span>
          <input defaultValue={inquiry.details ?? ""} maxLength={500} name="details" />
        </label>
        <label className={`${styles.jsonField} ${styles.inquiryEditWide}`}>
          <span>Message</span>
          <textarea
            defaultValue={inquiry.message}
            maxLength={10_000}
            name="message"
            required
            rows={5}
          />
        </label>
        <label className={styles.jsonField}>
          <span>Follow-up status</span>
          <select defaultValue={inquiry.status} name="status">
            <option value="NEW">New</option>
            <option value="IN_PROGRESS">In progress</option>
            <option value="RESOLVED">Resolved</option>
          </select>
        </label>
      </div>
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
      <div className={styles.editorFooterActions}>
        <button disabled={pending} type="submit">
          {pending ? "Saving…" : "Save inquiry"}
        </button>
        <button
          className={styles.secondaryButton}
          disabled={pending}
          onClick={onCancel}
          type="button"
        >
          Close editor
        </button>
      </div>
    </form>
  );
}

function InquiryDeleteForm({ inquiry }: { inquiry: AdminInquiry }) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(
    deleteInquiry,
    {},
  );

  return (
    <form
      action={formAction}
      className={styles.inquiryDeleteForm}
      onSubmit={(event) => {
        if (
          !window.confirm(
            `Permanently delete the inquiry from ${inquiry.name} (${inquiry.email})? This cannot be undone.`,
          )
        ) {
          event.preventDefault();
        }
      }}
    >
      <input name="id" type="hidden" value={inquiry.id} />
      <button className={styles.dangerTextButton} disabled={pending} type="submit">
        {pending ? "Deleting…" : "Delete"}
      </button>
      {state.error && (
        <small className={styles.error} role="alert">
          {state.error}
        </small>
      )}
      {state.success && (
        <small className={styles.success} role="status">
          {state.success}
        </small>
      )}
    </form>
  );
}

function inquiryPageHref(
  page: number,
  search: string,
  status: string,
) {
  const params = new URLSearchParams({
    view: "inquiries",
    inquiryPage: String(page),
  });
  if (search) params.set("inquirySearch", search);
  if (status) params.set("inquiryStatus", status);
  return `/admin?${params}`;
}

export default function InquiryTable({
  inquiries,
  searchTerm,
  statusFilter,
  currentPage,
  pageCount,
  totalCount,
}: {
  inquiries: AdminInquiry[];
  searchTerm: string;
  statusFilter: string;
  currentPage: number;
  pageCount: number;
  totalCount: number;
}) {
  return (
    <div>
      <form action="/admin" className={styles.tableTools} method="get">
        <input name="view" type="hidden" value="inquiries" />
        <input name="inquiryPage" type="hidden" value="1" />
        <label className={styles.searchField}>
          <span className={styles.srOnly}>Search inquiries</span>
          <svg aria-hidden="true" fill="none" viewBox="0 0 20 20">
            <circle cx="8.5" cy="8.5" r="5.5" />
            <path d="m13 13 4 4" />
          </svg>
          <input
            defaultValue={searchTerm}
            maxLength={100}
            name="inquirySearch"
            placeholder="Search name, email or request..."
            type="search"
          />
        </label>
        <label className={styles.inquiryStatusFilter}>
          <span className={styles.srOnly}>Filter by status</span>
          <select defaultValue={statusFilter} name="inquiryStatus">
            <option value="">All statuses</option>
            <option value="NEW">New</option>
            <option value="IN_PROGRESS">In progress</option>
            <option value="RESOLVED">Resolved</option>
          </select>
        </label>
        <button className={styles.secondaryButton} type="submit">
          Apply
        </button>
        {(searchTerm || statusFilter) && (
          <Link className={styles.textButton} href="/admin?view=inquiries">
            Clear
          </Link>
        )}
        <span>
          Showing {inquiries.length} of {totalCount}
        </span>
      </form>

      {inquiries.length === 0 ? (
        <p className={styles.emptyState}>
          {totalCount === 0
            ? "No inquiries match these filters."
            : "No inquiries are available on this page."}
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
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {inquiries.map((inquiry) => (
                <InquiryTableRow inquiry={inquiry} key={inquiry.id} />
              ))}
            </tbody>
          </table>
        </div>
      )}
      {pageCount > 1 && (
        <nav className={styles.storyPagination} aria-label="Inquiry pagination">
          {currentPage > 1 ? (
            <a href={inquiryPageHref(currentPage - 1, searchTerm, statusFilter)}>
              ← Previous
            </a>
          ) : (
            <span aria-disabled="true">← Previous</span>
          )}
          <span>
            Page {currentPage} of {pageCount} · {totalCount} inquiries
          </span>
          {currentPage < pageCount ? (
            <a href={inquiryPageHref(currentPage + 1, searchTerm, statusFilter)}>
              Next →
            </a>
          ) : (
            <span aria-disabled="true">Next →</span>
          )}
        </nav>
      )}
    </div>
  );
}

function InquiryTableRow({ inquiry }: { inquiry: AdminInquiry }) {
  const [editing, setEditing] = useState(false);

  return (
    <>
      <tr>
        <td>
          <strong>{inquiry.name}</strong>
          <a href={`mailto:${inquiry.email}`}>{inquiry.email}</a>
          {inquiry.phone && <a href={`tel:${inquiry.phone}`}>{inquiry.phone}</a>}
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
        <td>
          <div className={styles.inquiryRowActions}>
            <button
              aria-expanded={editing}
              className={styles.textButton}
              onClick={() => setEditing((current) => !current)}
              type="button"
            >
              {editing ? "Close" : "Edit"}
            </button>
            <InquiryDeleteForm inquiry={inquiry} />
          </div>
        </td>
      </tr>
      {editing && (
        <tr>
          <td className={styles.inquiryEditorCell} colSpan={6}>
            <InquiryEditForm
              inquiry={inquiry}
              onCancel={() => setEditing(false)}
            />
          </td>
        </tr>
      )}
    </>
  );
}
