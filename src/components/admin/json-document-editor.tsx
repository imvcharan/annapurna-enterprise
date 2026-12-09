"use client";

import { useCallback, useEffect, useState } from "react";
import { useActionState } from "react";
import Link from "next/link";
import {
  resetCmsPage,
  restoreCmsRevision,
  saveCmsPage,
} from "@/app/admin/cms-actions";
import type { FormState } from "@/lib/form-state";
import MediaPathPicker from "@/components/admin/media-path-picker";
import styles from "@/app/admin/admin.module.css";

type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

export type CmsPageEditorData = {
  slug: string;
  label: string;
  defaultJson: string;
  initialJson: string;
  updatedAt: string | null;
  customized: boolean;
  hasDraft: boolean;
  revisions: { id: string; createdAt: string }[];
};

function isJsonObject(value: JsonValue): value is { [key: string]: JsonValue } {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isJsonValue(value: unknown): value is JsonValue {
  if (
    value === null ||
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean"
  ) {
    return true;
  }
  if (Array.isArray(value)) {
    return value.every(isJsonValue);
  }
  return (
    typeof value === "object" &&
    Object.values(value).every(isJsonValue)
  );
}

function parseJson(initialJson: string): JsonValue {
  const parsed: unknown = JSON.parse(initialJson);
  if (!isJsonValue(parsed)) {
    throw new Error("The page content is not valid JSON data.");
  }
  return parsed;
}

function labelFor(value: string) {
  return value
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function valueAtPath(root: JsonValue, path: string[]): JsonValue | undefined {
  let value: JsonValue | undefined = root;
  for (const part of path) {
    if (Array.isArray(value)) {
      value = value[Number(part)];
    } else if (value !== undefined && isJsonObject(value)) {
      value = value[part];
    } else {
      return undefined;
    }
  }
  return value;
}

function updateAtPath(
  root: JsonValue,
  path: string[],
  nextValue: JsonValue,
): JsonValue {
  if (path.length === 0) {
    return nextValue;
  }

  const [head, ...tail] = path;
  if (Array.isArray(root)) {
    const index = Number(head);
    return root.map((item, currentIndex) =>
      currentIndex === index ? updateAtPath(item, tail, nextValue) : item,
    );
  }
  if (isJsonObject(root)) {
    return {
      ...root,
      [head]: updateAtPath(root[head], tail, nextValue),
    };
  }
  return root;
}

function blankLike(value: JsonValue): JsonValue {
  if (typeof value === "string" || value === null) {
    return "";
  }
  if (typeof value === "number") {
    return 0;
  }
  if (typeof value === "boolean") {
    return false;
  }
  if (Array.isArray(value)) {
    return [];
  }
  return Object.fromEntries(
    Object.entries(value).map(([key, child]) => [key, blankLike(child)]),
  );
}

function newArrayEntry(
  root: JsonValue,
  path: string[],
  values: JsonValue[],
): JsonValue {
  const key = path[path.length - 1];
  const parent = valueAtPath(root, path.slice(0, -1));
  if (key === "sections" && parent && isJsonObject(parent)) {
    return {
      type: "cards",
      eyebrow: "New section",
      title: "New section title",
      cards: [],
      columns: 3,
    };
  }
  if (key === "cards") {
    return { title: "", description: "", alt: "", label: "" };
  }
  if (key === "items" && parent && isJsonObject(parent)) {
    if (parent.type === "steps") {
      return { number: "", title: "", description: "" };
    }
    return { value: "", label: "" };
  }
  const sample = values[0];
  if (sample !== undefined) {
    return blankLike(sample);
  }
  return "";
}

function CmsPageForm({
  page,
}: {
  page: CmsPageEditorData;
}) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(
    saveCmsPage,
    {},
  );
  const [content, setContent] = useState<JsonValue>(() =>
    parseJson(page.initialJson),
  );
  const [resetDone, setResetDone] = useState(false);
  const handleReset = useCallback(() => {
    setContent(parseJson(page.defaultJson));
    setResetDone(true);
  }, [page.defaultJson]);
  const hasDraft =
    resetDone
      ? false
      : state.savedMode === "draft"
        ? true
        : state.savedMode === "published"
          ? false
          : page.hasDraft;
  const previewHref = `/admin/page-preview/${page.slug
    .split("/")
    .map(encodeURIComponent)
    .join("/")}`;

  function update(path: string[], value: JsonValue) {
    setContent((current) => updateAtPath(current, path, value));
  }

  function removeArrayItem(path: string[], index: number) {
    setContent((current) => {
      const items = valueAtPath(current, path);
      if (!Array.isArray(items)) {
        return current;
      }
      return updateAtPath(
        current,
        path,
        items.filter((_, currentIndex) => currentIndex !== index),
      );
    });
  }

  function moveArrayItem(path: string[], index: number, direction: -1 | 1) {
    setContent((current) => {
      const items = valueAtPath(current, path);
      if (!Array.isArray(items)) {
        return current;
      }
      const nextIndex = index + direction;
      if (nextIndex < 0 || nextIndex >= items.length) {
        return current;
      }
      const nextItems = [...items];
      [nextItems[index], nextItems[nextIndex]] = [
        nextItems[nextIndex],
        nextItems[index],
      ];
      return updateAtPath(current, path, nextItems);
    });
  }

  function renderEditor(value: JsonValue, path: string[] = [], depth = 0) {
    if (Array.isArray(value)) {
      return (
        <details className={styles.jsonGroup} open={depth < 2}>
          <summary>
            <span>{labelFor(path[path.length - 1] ?? "Content")}</span>
            <span className={styles.arrayCount}>{value.length} items</span>
          </summary>
          <div className={styles.jsonChildren}>
            {value.map((item, index) => (
              <div className={styles.arrayItem} key={`${path.join(".")}-${index}`}>
                <div className={styles.arrayItemHeader}>
                  <strong>
                    {labelFor(path[path.length - 1] ?? "Item")} {index + 1}
                  </strong>
                  <div className={styles.arrayActions}>
                    <button
                      aria-label={`Move item ${index + 1} up`}
                      disabled={index === 0}
                      onClick={() => moveArrayItem(path, index, -1)}
                      type="button"
                    >
                      ↑
                    </button>
                    <button
                      aria-label={`Move item ${index + 1} down`}
                      disabled={index === value.length - 1}
                      onClick={() => moveArrayItem(path, index, 1)}
                      type="button"
                    >
                      ↓
                    </button>
                    <button
                      aria-label={`Remove item ${index + 1}`}
                      onClick={() => removeArrayItem(path, index)}
                      type="button"
                    >
                      Remove
                    </button>
                  </div>
                </div>
                {renderEditor(item, [...path, String(index)], depth + 1)}
              </div>
            ))}
            <button
              className={styles.secondaryButton}
              onClick={() =>
                update(path, [...value, newArrayEntry(content, path, value)])
              }
              type="button"
            >
              Add {labelFor(path[path.length - 1] ?? "item").replace(/s$/, "")}
            </button>
          </div>
        </details>
      );
    }

    if (isJsonObject(value)) {
      return (
        <details className={styles.jsonGroup} open={depth < 1}>
          <summary>{labelFor(path[path.length - 1] ?? "Page content")}</summary>
          <div className={styles.jsonChildren}>
            {Object.entries(value).map(([key, child]) =>
              renderEditor(child, [...path, key], depth + 1),
            )}
          </div>
        </details>
      );
    }

    const label = labelFor(path[path.length - 1] ?? "Value");
    if (typeof value === "boolean") {
      return (
        <label className={styles.booleanField} key={path.join(".")}>
          <input
            checked={value}
            onChange={(event) => update(path, event.target.checked)}
            type="checkbox"
          />
          <span>{label}</span>
        </label>
      );
    }

    const fieldValue = value === null ? "" : String(value);
    const isImagePath = /image|logo/i.test(path[path.length - 1] ?? "");
    const multiline = path.some((part) =>
      /description|paragraph|intro|message|quote|detail/i.test(part),
    );
    return (
      <label className={styles.jsonField} key={path.join(".")}>
        <span>{label}</span>
        {isImagePath ? (
          <MediaPathPicker
            label={label}
            onChange={(nextValue) => update(path, nextValue)}
            value={fieldValue}
          />
        ) : multiline ? (
          <textarea
            onChange={(event) => update(path, event.target.value)}
            rows={3}
            value={fieldValue}
          />
        ) : (
          <input
            onChange={(event) =>
              update(
                path,
                typeof value === "number"
                  ? Number(event.target.value)
                  : event.target.value,
              )
            }
            type={typeof value === "number" ? "number" : "text"}
            value={fieldValue}
          />
        )}
      </label>
    );
  }

  return (
    <>
    <form action={formAction} className={styles.cmsEditorForm}>
      <input name="slug" type="hidden" value={page.slug} />
      <input name="content" type="hidden" value={JSON.stringify(content)} />
      <div className={styles.cmsEditorTopline}>
        <div>
          <span className={hasDraft ? styles.draftBadge : styles.liveBadge}>
            {hasDraft ? "Draft changes" : "Live version"}
          </span>
          <p>
            {page.updatedAt
              ? `Last saved ${new Date(page.updatedAt).toLocaleString("en-IN")}`
              : "Using built-in content."}
          </p>
        </div>
        <div className={styles.cmsPreviewActions}>
          <Link
            className={styles.previewLink}
            href={page.slug === "homepage" ? "/" : `/${page.slug}`}
            rel="noreferrer"
            target="_blank"
          >
            View live page <span aria-hidden="true">↗</span>
          </Link>
          {hasDraft && (
            <Link
              className={styles.previewLink}
              href={previewHref}
              rel="noreferrer"
              target="_blank"
            >
              Preview draft <span aria-hidden="true">↗</span>
            </Link>
          )}
        </div>
      </div>
      <div className={styles.jsonEditor}>
        {renderEditor(content)}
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
        <p>Save a private draft first, preview it, then publish when ready.</p>
        <div className={styles.editorFooterActions}>
          <button
            className={styles.secondaryButton}
            disabled={pending}
            name="intent"
            type="submit"
            value="draft"
          >
            {pending ? "Saving…" : "Save draft"}
          </button>
          <button
            disabled={pending}
            name="intent"
            type="submit"
            value="publish"
          >
            {pending ? "Publishing…" : "Publish changes"}
          </button>
        </div>
      </div>
    </form>
    <ResetPageForm
      onReset={handleReset}
      pageSlug={page.slug}
    />
      {page.revisions.length > 0 && (
        <section className={styles.revisionHistory} aria-label="Published versions">
          <h3>Recent published versions</h3>
          <p>Restore creates a new revision, so the current version is preserved.</p>
          <ul>
            {page.revisions.map((revision) => (
              <li key={revision.id}>
                <span>{new Date(revision.createdAt).toLocaleString("en-IN")}</span>
                <RevisionRestoreButton pageSlug={page.slug} revisionId={revision.id} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

function ResetPageForm({
  pageSlug,
  onReset,
}: {
  pageSlug: string;
  onReset: () => void;
}) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(
    resetCmsPage,
    {},
  );
  useEffect(() => {
    if (state.success) {
      onReset();
    }
  }, [onReset, state.success]);
  return (
    <form action={formAction} className={styles.revisionRestoreForm}>
      <input name="slug" type="hidden" value={pageSlug} />
      <button
        className={styles.textButton}
        disabled={pending}
        onClick={(event) => {
          if (!window.confirm("Reset this page to its built-in content? The current published version will be saved as a revision.")) {
            event.preventDefault();
          }
        }}
        type="submit"
      >
        {pending ? "Resetting…" : "Reset to built-in content"}
      </button>
      {state.error && <small className={styles.error} role="alert">{state.error}</small>}
      {state.success && <small className={styles.success} role="status">{state.success}</small>}
    </form>
  );
}

function RevisionRestoreButton({
  pageSlug,
  revisionId,
}: {
  pageSlug: string;
  revisionId: string;
}) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(
    restoreCmsRevision,
    {},
  );
  return (
    <form action={formAction} className={styles.revisionRestoreForm}>
      <input name="slug" type="hidden" value={pageSlug} />
      <input name="revisionId" type="hidden" value={revisionId} />
      <button
        className={styles.textButton}
        disabled={pending}
        onClick={(event) => {
          if (!window.confirm("Restore this published version?")) {
            event.preventDefault();
          }
        }}
        type="submit"
      >
        {pending ? "Restoring…" : "Restore"}
      </button>
      {state.error && <small className={styles.error} role="alert">{state.error}</small>}
      {state.success && <small className={styles.success} role="status">{state.success}</small>}
    </form>
  );
}

export default function JsonDocumentEditor({
  pages,
}: {
  pages: CmsPageEditorData[];
}) {
  const [selectedSlug, setSelectedSlug] = useState("");
  const [search, setSearch] = useState("");
  const selectedPage = pages.find((page) => page.slug === selectedSlug);

  return (
    <div className={styles.cmsManager}>
      {selectedPage ? (
        <>
          <div className={styles.cmsToolbar}>
            <button
              className={styles.secondaryButton}
              onClick={() => setSelectedSlug("")}
              type="button"
            >
              ← All pages
            </button>
            <span>{selectedPage.label}</span>
          </div>
          <CmsPageForm
            key={selectedPage.slug}
            page={selectedPage}
          />
        </>
      ) : (
        <>
          <div className={styles.cmsToolbar}>
            <label className={styles.pageSearch}>
              <span>Find a page</span>
              <input
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search title or URL"
                type="search"
                value={search}
              />
            </label>
            <span>{pages.length} pages available</span>
          </div>
          {pages.length === 0 ? (
            <p className={styles.emptyState}>No editable pages are available.</p>
          ) : (
            <div className={styles.pageIndex}>
              {pages
                .filter((page) =>
                  `${page.label} ${page.slug}`
                    .toLowerCase()
                    .includes(search.trim().toLowerCase()),
                )
                .map((page) => (
                  <button
                    className={styles.pageIndexCard}
                    key={page.slug}
                    onClick={() => setSelectedSlug(page.slug)}
                    type="button"
                  >
                    <span className={styles.pageIndexTopline}>
                      <strong>{page.label.split(" · ")[0]}</strong>
                      <span data-customized={page.customized}>
                        {page.customized ? "Customized" : "Default content"}
                      </span>
                    </span>
                    <code>/{page.slug === "homepage" ? "" : page.slug}</code>
                    <small>
                      {page.updatedAt
                        ? `Last updated ${new Date(page.updatedAt).toLocaleDateString("en-IN")}`
                        : "Ready to edit"}
                    </small>
                    <span className={styles.pageIndexAction}>Open editor →</span>
                  </button>
                ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
