"use client";

import Link from "next/link";
import { useActionState, useCallback, useState } from "react";
import { deleteInquiry, updateInquiryStatus } from "@/app/admin/actions";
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

function isInquiryStatus(value: string): value is AdminInquiry["status"] {
  return value === "NEW" || value === "IN_PROGRESS" || value === "RESOLVED";
}

function InquiryDeleteForm({
  inquiry,
  onDeleteStart,
  onDeleteSuccess,
}: {
  inquiry: AdminInquiry;
  onDeleteStart: () => void;
  onDeleteSuccess: (message: string) => void;
}) {
  const deleteAction = useCallback(
    async (previousState: FormState, formData: FormData) => {
      const result = await deleteInquiry(previousState, formData);
      if (result.success) {
        onDeleteSuccess(result.success);
      }
      return result;
    },
    [onDeleteSuccess],
  );
  const [state, formAction, pending] = useActionState<FormState, FormData>(
    deleteAction,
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
        } else {
          onDeleteStart();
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

function InquiryStatusForm({ inquiry }: { inquiry: AdminInquiry }) {
  const [status, setStatus] = useState(inquiry.status);
  const action = useCallback(
    async (previousState: FormState, formData: FormData) => {
      const result = await updateInquiryStatus(previousState, formData);
      const submittedStatus = formData.get("status");
      if (
        result.success &&
        typeof submittedStatus === "string" &&
        isInquiryStatus(submittedStatus)
      ) {
        setStatus(submittedStatus);
      }
      return result;
    },
    [],
  );
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <form action={formAction} className={styles.inquiryStatusForm}>
      <input name="id" type="hidden" value={inquiry.id} />
      <div className={styles.inquiryStatusActions}>
        <select
          aria-label={`Follow-up status for ${inquiry.name}`}
          name="status"
          onChange={(event) => {
            if (isInquiryStatus(event.target.value)) {
              setStatus(event.target.value);
            }
          }}
          value={status}
        >
          <option value="NEW">New</option>
          <option value="IN_PROGRESS">In progress</option>
          <option value="RESOLVED">Resolved</option>
        </select>
        <button
          className={styles.secondaryButton}
          disabled={pending || status === inquiry.status}
          type="submit"
        >
          {pending ? "Saving…" : "Save"}
        </button>
      </div>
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

function InquiryRow({
  inquiry,
  onDeleteStart,
  onDeleteSuccess,
}: {
  inquiry: AdminInquiry;
  onDeleteStart: () => void;
  onDeleteSuccess: (message: string) => void;
}) {
  const statusLabel =
    inquiry.status === "IN_PROGRESS"
      ? "In progress"
      : inquiry.status === "NEW"
        ? "New"
        : "Resolved";

  return (
    <article className={styles.inquiryRow} role="row">
      <div className={styles.inquiryCell} data-label="Contact" role="cell">
        <strong>{inquiry.name}</strong>
        <a href={`mailto:${inquiry.email}`}>{inquiry.email}</a>
        {inquiry.phone && <a href={`tel:${inquiry.phone}`}>{inquiry.phone}</a>}
      </div>
      <div className={styles.inquiryCell} data-label="Request" role="cell">
        <span
          className={styles.typeBadge}
          data-type={inquiry.type.toLowerCase()}
        >
          {inquiry.type === "QUOTE" ? "Product quote" : "General"}
        </span>
        <strong>{inquiry.subject}</strong>
        {inquiry.details && <span>{inquiry.details}</span>}
      </div>
      <div
        className={`${styles.inquiryCell} ${styles.inquiryMessageCell}`}
        data-label="Message"
        role="cell"
      >
        <details className={styles.inquiryMessage}>
          <summary>Read full message</summary>
          <p>{inquiry.message}</p>
        </details>
      </div>
      <div className={styles.inquiryCell} data-label="Received" role="cell">
        <time dateTime={inquiry.createdAt}>
          {new Date(inquiry.createdAt).toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "short",
          })}
        </time>
      </div>
      <div className={styles.inquiryCell} data-label="Status" role="cell">
        <span
          className={styles.statusBadge}
          data-status={inquiry.status.toLowerCase()}
        >
          {statusLabel}
        </span>
        <InquiryStatusForm
          inquiry={inquiry}
          key={`${inquiry.id}:${inquiry.status}`}
        />
      </div>
      <div className={styles.inquiryCell} data-label="Actions" role="cell">
        <InquiryDeleteForm
          inquiry={inquiry}
          onDeleteStart={onDeleteStart}
          onDeleteSuccess={onDeleteSuccess}
        />
      </div>
    </article>
  );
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
  const [deleteSuccess, setDeleteSuccess] = useState("");

  return (
    <div>
      {deleteSuccess && (
        <p className={styles.success} role="status">
          {deleteSuccess}
        </p>
      )}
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
        <div
          aria-label="Website inquiries"
          className={styles.inquiryList}
          role="table"
        >
          <div role="rowgroup">
            <div className={styles.inquiryHeader} role="row">
              <span role="columnheader">Contact</span>
              <span role="columnheader">Request</span>
              <span role="columnheader">Message</span>
              <span role="columnheader">Received</span>
              <span role="columnheader">Status</span>
              <span role="columnheader">Actions</span>
            </div>
          </div>
          <div className={styles.inquiryRows} role="rowgroup">
            {inquiries.map((inquiry) => (
              <InquiryRow
                inquiry={inquiry}
                key={inquiry.id}
                onDeleteStart={() => setDeleteSuccess("")}
                onDeleteSuccess={setDeleteSuccess}
              />
            ))}
          </div>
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
