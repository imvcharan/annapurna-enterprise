"use client";

import Image from "next/image";
import { useActionState, useState } from "react";
import {
  deletePartner,
  savePartner,
} from "@/app/admin/partner-actions";
import MediaPathPicker from "@/components/admin/media-path-picker";
import type { FormState } from "@/lib/form-state";
import type { PartnerLogo } from "@/lib/partner-data";
import styles from "@/app/admin/admin.module.css";

export type AdminPartner = PartnerLogo & {
  id: string;
  sortOrder: number;
  isVisible: boolean;
};

function PartnerForm({
  partner,
  nextSortOrder,
  onBack,
}: {
  partner: AdminPartner | null;
  nextSortOrder: number;
  onBack: () => void;
}) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(
    savePartner,
    {},
  );
  const [imagePath, setImagePath] = useState(partner?.logoPath ?? "");
  const [name, setName] = useState(partner?.name ?? "");
  const [websiteUrl, setWebsiteUrl] = useState(partner?.websiteUrl ?? "");
  const [sortOrder, setSortOrder] = useState(
    String(partner ? partner.sortOrder + 1 : nextSortOrder),
  );
  const [isVisible, setIsVisible] = useState(partner?.isVisible ?? true);
  const id = state.savedId ?? partner?.id ?? "";
  const isEditing = Boolean(id);

  return (
    <form action={formAction} className={styles.partnerForm}>
      {id && <input name="id" type="hidden" value={id} />}
      <input name="logoPath" type="hidden" value={imagePath} />
      <div className={styles.editorToolbar}>
        <button className={styles.secondaryButton} onClick={onBack} type="button">
          ← All partners
        </button>
        <strong>{isEditing ? "Edit partner" : "Add partner"}</strong>
      </div>
      <div className={styles.partnerFormGrid}>
        <label className={styles.jsonField}>
          <span>Organization name</span>
          <input
            maxLength={160}
            name="name"
            onChange={(event) => setName(event.target.value)}
            required
            value={name}
          />
        </label>
        <label className={styles.jsonField}>
          <span>Website URL <small>(optional)</small></span>
          <input
            maxLength={500}
            name="websiteUrl"
            onChange={(event) => setWebsiteUrl(event.target.value)}
            placeholder="https://example.org"
            type="url"
            value={websiteUrl}
          />
        </label>
        <label className={styles.jsonField}>
          <span>Carousel position</span>
          <input
            max={1000}
            min={1}
            name="sortOrder"
            onChange={(event) => setSortOrder(event.target.value)}
            required
            type="number"
            value={sortOrder}
          />
        </label>
        <div className={styles.jsonField}>
          <span>Logo image</span>
          <MediaPathPicker
            label="Partner logo path"
            onChange={setImagePath}
            value={imagePath}
          />
        </div>
        <label className={styles.booleanField}>
          <input
            checked={isVisible}
            name="isVisible"
            onChange={(event) => setIsVisible(event.target.checked)}
            type="checkbox"
          />
          <span>Show this partner in the public carousel</span>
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
      <div className={styles.editorFooter}>
        <p>Changes appear on the website after saving.</p>
        <button disabled={pending || !imagePath} type="submit">
          {pending ? "Saving…" : isEditing ? "Save partner" : "Add partner"}
        </button>
      </div>
    </form>
  );
}

function RemovePartnerButton({ partnerId }: { partnerId: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(
    deletePartner,
    {},
  );
  return (
    <form action={action} className={styles.partnerRemoveForm}>
      <input name="id" type="hidden" value={partnerId} />
      <button
        className={styles.dangerTextButton}
        disabled={pending}
        onClick={(event) => {
          if (!window.confirm("Remove this partner from the directory?")) {
            event.preventDefault();
          }
        }}
        type="submit"
      >
        {pending ? "Removing…" : "Remove"}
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

export default function PartnerManager({
  partners,
}: {
  partners: AdminPartner[];
}) {
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const selectedPartner = partners.find((partner) => partner.id === selectedId);
  const filteredPartners = partners.filter((partner) =>
    partner.name.toLowerCase().includes(search.trim().toLowerCase()),
  );

  if (creating || selectedPartner) {
    return (
      <PartnerForm
        key={selectedPartner?.id ?? "new-partner"}
        nextSortOrder={
          partners.reduce(
            (highest, partner) => Math.max(highest, partner.sortOrder),
            -1,
          ) + 2
        }
        onBack={() => {
          setSelectedId(null);
          setCreating(false);
        }}
        partner={selectedPartner ?? null}
      />
    );
  }

  return (
    <div className={styles.partnerManager}>
      <div className={styles.cmsToolbar}>
        <label className={styles.pageSearch}>
          <span>Find a partner</span>
          <input
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search organization"
            type="search"
            value={search}
          />
        </label>
        <button
          className={styles.primaryButton}
          onClick={() => setCreating(true)}
          type="button"
        >
          + Add partner
        </button>
      </div>
      {filteredPartners.length === 0 ? (
        <p className={styles.emptyState}>
          {partners.length ? "No partners match this search." : "No partners have been added."}
        </p>
      ) : (
        <div className={styles.partnerTableWrap}>
          <table className={styles.storyTable}>
            <thead>
              <tr>
                <th scope="col">Partner</th>
                <th scope="col">Order</th>
                <th scope="col">Visibility</th>
                <th scope="col"><span className={styles.srOnly}>Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {filteredPartners.map((partner) => (
                <tr key={partner.id}>
                  <td>
                    <span className={styles.partnerTableIdentity}>
                      <Image
                        alt=""
                        height={44}
                        src={partner.logoPath}
                        unoptimized
                        width={74}
                      />
                      <span>
                        <strong>{partner.name}</strong>
                        {partner.websiteUrl && <small>{partner.websiteUrl}</small>}
                      </span>
                    </span>
                  </td>
                  <td>{partner.sortOrder + 1}</td>
                  <td>
                    <span
                      className={styles.storyStatus}
                      data-status={partner.isVisible ? "published" : "draft"}
                    >
                      {partner.isVisible ? "Visible" : "Hidden"}
                    </span>
                  </td>
                  <td>
                    <div className={styles.partnerRowActions}>
                      <button
                        className={styles.textButton}
                        onClick={() => setSelectedId(partner.id)}
                        type="button"
                      >
                        Edit
                      </button>
                      <RemovePartnerButton partnerId={partner.id} />
                    </div>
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
