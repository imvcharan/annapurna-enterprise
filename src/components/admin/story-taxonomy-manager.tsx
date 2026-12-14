"use client";

import { useState } from "react";
import { useActionState } from "react";
import {
  deleteStoryCategory,
  deleteStoryTag,
  saveStoryCategory,
  saveStoryTag,
} from "@/app/admin/taxonomy-actions";
import type { FormState } from "@/lib/form-state";
import styles from "@/app/admin/admin.module.css";

export type TaxonomyItem = {
  id: string;
  name: string;
  slug: string;
  usageCount: number;
};

type TaxonomyKind = "category" | "tag";
type TaxonomyAction = (
  previousState: FormState,
  formData: FormData,
) => Promise<FormState>;

function TaxonomyForm({
  kind,
  item,
  onCancel,
}: {
  kind: TaxonomyKind;
  item: TaxonomyItem | null;
  onCancel: () => void;
}) {
  const action: TaxonomyAction =
    kind === "category" ? saveStoryCategory : saveStoryTag;
  const [state, formAction, pending] = useActionState(action, {});
  const [name, setName] = useState(item?.name ?? "");
  const [slug, setSlug] = useState(item?.slug ?? "");

  return (
    <form action={formAction} className={styles.taxonomyForm}>
      {item && <input name="id" type="hidden" value={item.id} />}
      <label className={styles.jsonField}>
        <span>{kind === "category" ? "Category name" : "Topic name"}</span>
        <input
          maxLength={80}
          name="name"
          onChange={(event) => setName(event.target.value)}
          required
          value={name}
        />
      </label>
      <label className={styles.jsonField}>
        <span>URL key</span>
        <input
          maxLength={120}
          name="slug"
          onChange={(event) => setSlug(event.target.value)}
          readOnly={Boolean(item)}
          required
          value={slug}
        />
        <small>
          URL keys stay fixed after creation so existing topic links keep working.
        </small>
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
      <div className={styles.editorFooterActions}>
        <button disabled={pending} type="submit">
          {pending ? "Saving…" : item ? "Save changes" : `Create ${kind}`}
        </button>
        <button
          className={styles.secondaryButton}
          disabled={pending}
          onClick={onCancel}
          type="button"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

function TaxonomyDeleteButton({
  kind,
  item,
}: {
  kind: TaxonomyKind;
  item: TaxonomyItem;
}) {
  const action: TaxonomyAction =
    kind === "category" ? deleteStoryCategory : deleteStoryTag;
  const [state, formAction, pending] = useActionState(action, {});
  const label = kind === "category" ? "category" : "topic";

  return (
    <form
      action={formAction}
      className={styles.taxonomyDeleteForm}
      onSubmit={(event) => {
        const usageWarning =
          kind === "tag" && item.usageCount > 0
            ? ` It will be removed from ${item.usageCount} stories.`
            : "";
        if (
          !window.confirm(
            `Permanently delete the ${label} "${item.name}"?${usageWarning}`,
          )
        ) {
          event.preventDefault();
        }
      }}
    >
      <input name="id" type="hidden" value={item.id} />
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

function TaxonomyGroup({
  kind,
  items,
}: {
  kind: TaxonomyKind;
  items: TaxonomyItem[];
}) {
  const [editing, setEditing] = useState<TaxonomyItem | null>(null);
  const [creating, setCreating] = useState(false);
  const label = kind === "category" ? "Category" : "Topic";

  if (creating || editing) {
    return (
      <section className={styles.taxonomyPanel}>
        <div className={styles.panelHeading}>
          <div>
            <h3>{editing ? `Edit ${label.toLowerCase()}` : `Create ${label.toLowerCase()}`}</h3>
          </div>
        </div>
        <TaxonomyForm
          item={editing}
          kind={kind}
          onCancel={() => {
            setCreating(false);
            setEditing(null);
          }}
        />
      </section>
    );
  }

  return (
    <section className={styles.taxonomyPanel}>
      <div className={styles.panelHeading}>
        <div>
          <h3>{kind === "category" ? "Story categories" : "Story topics"}</h3>
          <p>
            {items.length} {kind === "category" ? "categories" : "topics"} ·
            {" "}used to organize and filter public stories
          </p>
        </div>
        <button
          className={styles.primaryButton}
          onClick={() => setCreating(true)}
          type="button"
        >
          + Add {label.toLowerCase()}
        </button>
      </div>
      {items.length === 0 ? (
        <p className={styles.emptyState}>
          No {kind === "category" ? "categories" : "topics"} yet. Add one before
          assigning it to stories.
        </p>
      ) : (
        <div className={styles.taxonomyList}>
          {items.map((item) => (
            <article className={styles.taxonomyRow} key={item.id}>
              <span>
                <strong>{item.name}</strong>
                <small>/{kind === "category" ? "stories?category=" : "stories?tag="}{item.slug}</small>
              </span>
              <span className={styles.taxonomyUsage}>
                {item.usageCount} {item.usageCount === 1 ? "story" : "stories"}
              </span>
              <div className={styles.partnerRowActions}>
                <button
                  className={styles.textButton}
                  onClick={() => setEditing(item)}
                  type="button"
                >
                  Edit
                </button>
                <TaxonomyDeleteButton item={item} kind={kind} />
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default function StoryTaxonomyManager({
  categories,
  tags,
}: {
  categories: TaxonomyItem[];
  tags: TaxonomyItem[];
}) {
  return (
    <div className={styles.taxonomyManager}>
      <TaxonomyGroup items={categories} kind="category" />
      <TaxonomyGroup items={tags} kind="tag" />
    </div>
  );
}
