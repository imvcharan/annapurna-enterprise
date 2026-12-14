"use client";

import { useActionState, useCallback, useState } from "react";
import {
  deactivateAdmin,
  inviteAdmin,
  resendAdminInvitation,
  updateAdminRole,
} from "@/app/admin/account-actions";
import type { FormState } from "@/lib/form-state";
import styles from "@/app/admin/admin.module.css";

export type AdminMember = {
  id: string;
  email: string;
  role: "SUPERADMIN" | "ADMIN" | "EDITOR";
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  invitationSentAt: string | null;
  invitationAcceptedAt: string | null;
  invitationExpiresAt: string | null;
  invitationExpired: boolean;
};

function InviteAdminForm() {
  const [state, formAction, pending] = useActionState(inviteAdmin, {});
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"EDITOR" | "ADMIN">("EDITOR");

  return (
    <form action={formAction} className={styles.inviteForm}>
      <label>
        Invite by email
        <input
          autoComplete="email"
          maxLength={254}
          name="email"
          onChange={(event) => setEmail(event.target.value)}
          placeholder="name@organization.org"
          required
          type="email"
          value={email}
        />
      </label>
      <label>
        Access level
        <select
          name="role"
          onChange={(event) =>
            setRole(event.target.value === "ADMIN" ? "ADMIN" : "EDITOR")
          }
          value={role}
        >
          <option value="EDITOR">Editor · public content only</option>
          <option value="ADMIN">Admin · content and inquiries</option>
        </select>
      </label>
      <button disabled={pending} type="submit">
        {pending ? "Sending invitation..." : "Send invitation"}
      </button>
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
    </form>
  );
}

function MemberRoleForm({
  member,
  isCurrentUser,
}: {
  member: AdminMember;
  isCurrentUser: boolean;
}) {
  const [role, setRole] = useState<"ADMIN" | "EDITOR">(
    member.role === "ADMIN" ? "ADMIN" : "EDITOR",
  );
  const action = useCallback(
    async (previousState: FormState, formData: FormData) => {
      const result = await updateAdminRole(previousState, formData);
      if (result.success) {
        setRole(formData.get("role") === "ADMIN" ? "ADMIN" : "EDITOR");
      }
      return result;
    },
    [],
  );
  const [state, formAction, pending] = useActionState(action, {});

  if (member.role === "SUPERADMIN") {
    return <span className={styles.roleBadge}>Superadmin</span>;
  }
  if (isCurrentUser) {
    return (
      <span className={styles.roleBadge}>
        {member.role === "ADMIN" ? "Admin · you" : "Editor · you"}
      </span>
    );
  }

  return (
    <form action={formAction} className={styles.memberRoleForm}>
      <input name="id" type="hidden" value={member.id} />
      <select
        aria-label={`Role for ${member.email}`}
        name="role"
        onChange={(event) =>
          setRole(event.target.value === "ADMIN" ? "ADMIN" : "EDITOR")
        }
        value={role}
      >
        <option value="ADMIN">Admin</option>
        <option value="EDITOR">Editor</option>
      </select>
      <button disabled={pending} type="submit">
        {pending ? "Saving..." : "Save role"}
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

function DeactivateMemberForm({
  member,
  isCurrentUser,
}: {
  member: AdminMember;
  isCurrentUser: boolean;
}) {
  const [state, formAction, pending] = useActionState(deactivateAdmin, {});

  if (!member.isActive) {
    return <span className={styles.statusBadge} data-status="inactive">Inactive</span>;
  }
  if (isCurrentUser) {
    return <span className={styles.statusBadge} data-status="active">You</span>;
  }
  if (member.role === "SUPERADMIN") {
    return <span className={styles.statusBadge} data-status="protected">Protected</span>;
  }

  return (
    <form
      action={formAction}
      className={styles.deactivateForm}
      onSubmit={(event) => {
        if (!window.confirm(`Deactivate ${member.email}? They will lose access immediately.`)) {
          event.preventDefault();
        }
      }}
    >
      <input name="id" type="hidden" value={member.id} />
      <button disabled={pending} type="submit">
        {pending ? "Deactivating..." : "Deactivate"}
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

function ResendInvitationForm({ member }: { member: AdminMember }) {
  const [state, formAction, pending] = useActionState(resendAdminInvitation, {});
  return (
    <form
      action={formAction}
      className={styles.deactivateForm}
      onSubmit={(event) => {
        if (!window.confirm(`Resend the invitation to ${member.email}?`)) {
          event.preventDefault();
        }
      }}
    >
      <input name="id" type="hidden" value={member.id} />
      <button disabled={pending} type="submit">
        {pending ? "Sending…" : "Resend invite"}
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

export default function AdminTeamPanel({
  members,
  currentAdminId,
  canViewSuperadmin,
}: {
  members: AdminMember[];
  currentAdminId: string;
  canViewSuperadmin: boolean;
}) {
  const activeCount = members.filter((member) => member.isActive).length;

  return (
    <div className={styles.teamPanel}>
      <div className={styles.roleOverview}>
        <article>
          <span className={styles.roleBadge}>Superadmin</span>
          <p>Full control, including team access and security settings.</p>
        </article>
        <article>
          <span className={styles.roleBadge}>Admin</span>
          <p>
            Manage site content, media, inquiries, and non-Superadmin accounts.
          </p>
        </article>
        <article>
          <span className={styles.roleBadge}>Editor</span>
          <p>Edit and publish public site content and upload images.</p>
        </article>
      </div>
      {!canViewSuperadmin && (
        <p className={styles.fieldHint}>
          Superadmin accounts are hidden and protected from changes.
        </p>
      )}
      <section className={styles.invitePanel} aria-labelledby="invite-admin-title">
        <div>
          <h3 id="invite-admin-title">Invite a teammate</h3>
          <p>
            They’ll set their password using a private, expiring email link.
            Retry a failed invitation by submitting the same address again.
          </p>
        </div>
        <InviteAdminForm />
      </section>
      <div className={styles.teamTableHeading}>
        <div>
          <h3>Admin accounts</h3>
          <p>{activeCount} active · {members.length} total</p>
        </div>
      </div>
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">Account</th>
              <th scope="col">Role</th>
              <th scope="col">Last sign in</th>
              <th scope="col">Access</th>
            </tr>
          </thead>
          <tbody>
            {members.map((member) => (
              <tr key={member.id}>
                <td>
                  <strong>{member.email}</strong>
                  <span>
                    Added{" "}
                    {new Date(member.createdAt).toLocaleDateString("en-IN")}
                  </span>
                  {member.invitationSentAt &&
                    !member.invitationAcceptedAt && (
                      <span>
                        Last invited{" "}
                        {new Date(member.invitationSentAt).toLocaleString("en-IN")}
                      </span>
                    )}
                  {member.invitationAcceptedAt ? (
                    <span className={styles.statusBadge} data-status="active">
                      Invitation accepted
                    </span>
                  ) : member.isActive ? (
                    <span className={styles.statusBadge} data-status="pending">
                      {member.invitationExpired
                        ? "Invitation expired"
                        : "Invitation pending"}
                    </span>
                  ) : null}
                  {member.isActive &&
                    !member.invitationAcceptedAt &&
                    member.role !== "SUPERADMIN" && (
                      <ResendInvitationForm member={member} />
                    )}
                </td>
                <td>
                  <MemberRoleForm
                    isCurrentUser={member.id === currentAdminId}
                    member={member}
                  />
                </td>
                <td>
                  {member.lastLoginAt
                    ? new Date(member.lastLoginAt).toLocaleString("en-IN")
                    : "Never"}
                </td>
                <td>
                  <DeactivateMemberForm
                    isCurrentUser={member.id === currentAdminId}
                    member={member}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
