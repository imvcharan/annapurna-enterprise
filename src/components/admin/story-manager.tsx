"use client";

import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  useActionState,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  deleteStory,
  restoreStoryRevision,
  saveStory,
} from "@/app/admin/story-actions";
import MediaPathPicker from "@/components/admin/media-path-picker";
import type { FormState } from "@/lib/form-state";
import type {
  AdminStory,
  StoryCategoryOption,
  StoryTagOption,
} from "@/lib/stories";
import styles from "@/app/admin/admin.module.css";

export type AdminStoryItem = Omit<
  AdminStory,
  "publishedAt" | "updatedAt" | "revisions"
> & {
  publishedAt: string | null;
  updatedAt: string;
  revisions: { id: string; createdAt: string }[];
};

function utcDateTimeValue(value: string | null) {
  if (!value) {
    return "";
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  return date.toISOString().slice(0, 16);
}

function slugFromTitle(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function isSafeLinkUrl(value: string) {
  if (!value) {
    return false;
  }
  if (value.startsWith("#")) {
    return true;
  }
  try {
    const base = new URL("https://annapurna.invalid");
    if (value.startsWith("//") || value.startsWith("/\\")) {
      return false;
    }
    const parsed = new URL(value, base);
    if (parsed.origin === base.origin) {
      return true;
    }
    return ["http:", "https:", "mailto:", "tel:"].includes(parsed.protocol);
  } catch {
    return false;
  }
}

function StoryForm({
  story,
  categories,
  tags,
  onBack,
}: {
  story: AdminStoryItem | null;
  categories: StoryCategoryOption[];
  tags: StoryTagOption[];
  onBack: () => void;
}) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(
    saveStory,
    {},
  );
  useEffect(() => {
    if (state.success && state.savedId) {
      onBack();
    }
  }, [onBack, state.savedId, state.success]);
  const [title, setTitle] = useState(story?.title ?? "");
  const [slug, setSlug] = useState(story?.slug ?? "");
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(Boolean(story?.slug));
  const [body, setBody] = useState(story?.body ?? "");
  const [bodyMode, setBodyMode] = useState<"write" | "preview">("write");
  const [linkPanelOpen, setLinkPanelOpen] = useState(false);
  const [linkText, setLinkText] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [linkError, setLinkError] = useState("");
  const [imagePanelOpen, setImagePanelOpen] = useState(false);
  const [inlineImagePath, setInlineImagePath] = useState("");
  const [inlineImageAlt, setInlineImageAlt] = useState("");
  const bodyEditor = useRef<HTMLTextAreaElement>(null);
  const [imagePath, setImagePath] = useState(story?.imagePath ?? "");
  const [coverUploadPending, setCoverUploadPending] = useState(false);
  const [status, setStatus] = useState(story?.status ?? "DRAFT");
  const [storyType, setStoryType] = useState(story?.type ?? "NEWS");
  const [categoryId, setCategoryId] = useState(story?.category?.id ?? "");
  const [excerpt, setExcerpt] = useState(story?.excerpt ?? "");
  const [tagIds, setTagIds] = useState(
    story?.tags.map((tag) => tag.id) ?? [],
  );
  const [imageAlt, setImageAlt] = useState(story?.imageAlt ?? "");
  const [seoTitle, setSeoTitle] = useState(story?.seoTitle ?? "");
  const [seoDescription, setSeoDescription] = useState(
    story?.seoDescription ?? "",
  );
  const [publishAt, setPublishAt] = useState(
    utcDateTimeValue(story?.publishedAt ?? null),
  );

  const id = state.savedId ?? story?.id ?? "";
  const previewSlug = state.savedSlug ?? story?.slug ?? "";
  const publishedAtIso = useMemo(() => {
    if (!publishAt) {
      return "";
    }
    const date = new Date(`${publishAt}:00Z`);
    return Number.isNaN(date.getTime()) ? "" : date.toISOString();
  }, [publishAt]);
  const isPubliclyAvailable =
    status === "PUBLISHED";
  const needsFeaturedImage = status === "PUBLISHED" || status === "SCHEDULED";

  function applyBodyEdit(
    nextBody: string,
    selectionStart: number,
    selectionEnd = selectionStart,
  ) {
    setBody(nextBody);
    requestAnimationFrame(() => {
      const editor = bodyEditor.current;
      if (editor) {
        editor.focus();
        editor.setSelectionRange(selectionStart, selectionEnd);
      }
    });
  }

  function insertAtCursor(value: string) {
    const editor = bodyEditor.current;
    const start = editor?.selectionStart ?? body.length;
    const end = editor?.selectionEnd ?? start;
    const nextBody = `${body.slice(0, start)}${value}${body.slice(end)}`;
    applyBodyEdit(nextBody, start + value.length);
  }

  function wrapSelection(before: string, after: string, placeholder: string) {
    const editor = bodyEditor.current;
    const start = editor?.selectionStart ?? body.length;
    const end = editor?.selectionEnd ?? start;
    const selected = body.slice(start, end) || placeholder;
    const value = `${before}${selected}${after}`;
    const nextBody = `${body.slice(0, start)}${value}${body.slice(end)}`;
    applyBodyEdit(
      nextBody,
      start + before.length,
      start + before.length + selected.length,
    );
  }

  function prefixSelectedLines(prefix: string, placeholder: string) {
    const editor = bodyEditor.current;
    const start = editor?.selectionStart ?? body.length;
    const end = editor?.selectionEnd ?? start;
    const lineStart = body.lastIndexOf("\n", start - 1) + 1;
    let lineEnd = end;
    if (lineEnd === start) {
      const nextLineBreak = body.indexOf("\n", start);
      lineEnd = nextLineBreak === -1 ? body.length : nextLineBreak;
    } else if (body[lineEnd - 1] === "\n") {
      lineEnd -= 1;
    }

    const selected = body.slice(lineStart, lineEnd) || placeholder;
    const value = selected
      .split("\n")
      .map((line) => `${prefix}${line}`)
      .join("\n");
    const before = body.slice(0, lineStart);
    const after = body.slice(lineEnd);
    const beforeGap =
      before.length > 0 && !before.endsWith("\n\n") ? "\n" : "";
    const afterGap = after.startsWith("\n\n")
      ? ""
      : after.startsWith("\n")
        ? "\n"
        : "\n\n";
    const insertStart = lineStart + beforeGap.length;
    const nextBody = `${before}${beforeGap}${value}${afterGap}${after}`;
    applyBodyEdit(nextBody, insertStart, insertStart + value.length);
  }

  function insertBlockAtCursor(value: string) {
    const editor = bodyEditor.current;
    const start = editor?.selectionStart ?? body.length;
    const end = editor?.selectionEnd ?? start;
    const before = body.slice(0, start);
    const after = body.slice(end);
    const beforeGap =
      before.length === 0 || before.endsWith("\n\n")
        ? ""
        : before.endsWith("\n")
          ? "\n"
          : "\n\n";
    const afterGap = after.startsWith("\n\n")
      ? ""
      : after.startsWith("\n")
        ? "\n"
        : "\n\n";
    const insertStart = start + beforeGap.length;
    const nextBody = `${before}${beforeGap}${value}${afterGap}${after}`;
    applyBodyEdit(nextBody, insertStart + value.length);
  }

  function openLinkPanel() {
    const editor = bodyEditor.current;
    const start = editor?.selectionStart ?? body.length;
    const end = editor?.selectionEnd ?? start;
    setLinkText(body.slice(start, end));
    setLinkUrl("");
    setLinkError("");
    setLinkPanelOpen(true);
    setImagePanelOpen(false);
  }

  function insertLink() {
    const url = linkUrl.trim();
    if (!isSafeLinkUrl(url)) {
      setLinkError("Enter a valid website, email, phone, or site-relative URL.");
      return;
    }

    const label = linkText.trim() || url;
    const escapedLabel = label
      .replaceAll("\\", "\\\\")
      .replaceAll("[", "\\[")
      .replaceAll("]", "\\]");
    const escapedUrl = url
      .replaceAll(" ", "%20")
      .replaceAll("(", "%28")
      .replaceAll(")", "%29");
    insertAtCursor(`[${escapedLabel}](${escapedUrl})`);
    setLinkPanelOpen(false);
  }

  function insertInlineImage() {
    if (!inlineImagePath) {
      return;
    }
    const escapedAlt = inlineImageAlt
      .trim()
      .replaceAll("\\", "\\\\")
      .replaceAll("[", "\\[")
      .replaceAll("]", "\\]");
    insertBlockAtCursor(`![${escapedAlt}](${inlineImagePath})`);
    setInlineImagePath("");
    setInlineImageAlt("");
    setImagePanelOpen(false);
  }

  return (
    <form
      action={formAction}
      className={styles.storyForm}
      onSubmit={(event) => {
        if (coverUploadPending) {
          event.preventDefault();
        }
      }}
    >
      <input name="id" type="hidden" value={id} />
      <input name="publishedAt" type="hidden" value={publishedAtIso} />
      <input name="imagePath" type="hidden" value={imagePath} />
      <div className={styles.editorToolbar}>
        <button className={styles.secondaryButton} onClick={onBack} type="button">
          ← All stories
        </button>
        <div className={styles.storyEditorActions}>
          {id && previewSlug ? (
            <Link
              className={styles.secondaryButton}
              href={`/admin/story-preview/${encodeURIComponent(previewSlug)}`}
              rel="noreferrer"
              target="_blank"
            >
              Preview draft ↗
            </Link>
          ) : (
            <span className={styles.helperText}>Save once to preview</span>
          )}
          {previewSlug && slug !== previewSlug && (
            <span className={styles.helperText}>Save changes before previewing the new URL.</span>
          )}
          {previewSlug && isPubliclyAvailable && (
            <Link
              className={styles.textButton}
              href={`/stories/${encodeURIComponent(previewSlug)}`}
              rel="noreferrer"
              target="_blank"
            >
              View live page ↗
            </Link>
          )}
        </div>
      </div>

      <div className={styles.storyFormGrid}>
        <label className={styles.jsonField}>
          <span>Story title</span>
          <input
            maxLength={180}
            name="title"
            onChange={(event) => {
              const nextTitle = event.target.value;
              setTitle(nextTitle);
              if (!slugManuallyEdited) {
                setSlug(slugFromTitle(nextTitle));
              }
            }}
            required
            value={title}
          />
        </label>
        <label className={styles.jsonField}>
          <span>URL slug</span>
          <input
            maxLength={120}
            name="slug"
            onChange={(event) => {
              setSlugManuallyEdited(true);
              setSlug(event.target.value);
            }}
            pattern="[A-Za-z0-9]+([\-][A-Za-z0-9]+)*"
            required
            value={slug}
          />
          <small>Public address: /stories/{slug || "your-story-title"}</small>
        </label>
        <label className={styles.jsonField}>
          <span>Story type</span>
          <select
            name="type"
            onChange={(event) => setStoryType(event.target.value as typeof storyType)}
            value={storyType}
          >
            <option value="NEWS">News</option>
            <option value="IMPACT_STORY">Impact story</option>
            <option value="CASE_STUDY">Case study</option>
          </select>
        </label>
        <label className={styles.jsonField}>
          <span>Category</span>
          <select
            name="categoryId"
            onChange={(event) => setCategoryId(event.target.value)}
            value={categoryId}
          >
            <option value="">No category</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          {categories.length === 0 && (
            <small>
              Add a category in Stories → Taxonomies before assigning one.
            </small>
          )}
        </label>
        <label className={`${styles.jsonField} ${styles.storyWideField}`}>
          <span>Short summary</span>
          <textarea
            maxLength={500}
            name="excerpt"
            onChange={(event) => setExcerpt(event.target.value)}
            placeholder="A clear summary for story cards and search results."
            required={status === "PUBLISHED" || status === "SCHEDULED"}
            rows={3}
            value={excerpt}
          />
        </label>
        <div className={`${styles.jsonField} ${styles.storyWideField}`}>
          <span>Story content</span>
          <input name="body" type="hidden" value={body} />
          <div className={styles.markdownToolbar} aria-label="Story content view">
            <button
              aria-pressed={bodyMode === "write"}
              className={bodyMode === "write" ? styles.selectedTab : styles.secondaryButton}
              onClick={() => setBodyMode("write")}
              type="button"
            >
              Write
            </button>
            <button
              aria-pressed={bodyMode === "preview"}
              className={bodyMode === "preview" ? styles.selectedTab : styles.secondaryButton}
              onClick={() => setBodyMode("preview")}
              type="button"
            >
              Preview
            </button>
          </div>
          {bodyMode === "write" ? (
            <>
              <div
                className={styles.markdownFormattingToolbar}
                role="toolbar"
                aria-label="Story content formatting"
              >
                <button
                  aria-label="Bold"
                  className={styles.markdownToolButton}
                  onClick={() => wrapSelection("**", "**", "bold text")}
                  title="Bold"
                  type="button"
                >
                  <strong>B</strong>
                </button>
                <button
                  aria-label="Italic"
                  className={styles.markdownToolButton}
                  onClick={() => wrapSelection("*", "*", "italic text")}
                  title="Italic"
                  type="button"
                >
                  <em>I</em>
                </button>
                <button
                  className={styles.markdownToolButton}
                  onClick={() => prefixSelectedLines("## ", "Section heading")}
                  type="button"
                >
                  Heading
                </button>
                <button
                  className={styles.markdownToolButton}
                  onClick={() => prefixSelectedLines("- ", "List item")}
                  type="button"
                >
                  Bulleted list
                </button>
                <button
                  className={styles.markdownToolButton}
                  onClick={() => prefixSelectedLines("1. ", "List item")}
                  type="button"
                >
                  Numbered list
                </button>
                <button
                  className={styles.markdownToolButton}
                  onClick={() => prefixSelectedLines("> ", "Quote")}
                  type="button"
                >
                  Quote
                </button>
                <button
                  aria-expanded={linkPanelOpen}
                  className={styles.markdownToolButton}
                  onClick={openLinkPanel}
                  type="button"
                >
                  Insert link
                </button>
                <button
                  aria-expanded={imagePanelOpen}
                  className={styles.markdownToolButton}
                  onClick={() => {
                    setImagePanelOpen((open) => !open);
                    setLinkPanelOpen(false);
                  }}
                  type="button"
                >
                  Insert image
                </button>
              </div>
              {linkPanelOpen && (
                <div
                  className={styles.markdownInsertPanel}
                >
                  <label>
                    <span>Link text</span>
                    <input
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          event.preventDefault();
                          insertLink();
                        }
                      }}
                      onChange={(event) => setLinkText(event.target.value)}
                      placeholder="Text to display"
                      value={linkText}
                    />
                  </label>
                  <label>
                    <span>Link URL</span>
                    <input
                      autoComplete="url"
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          event.preventDefault();
                          insertLink();
                        }
                      }}
                      onChange={(event) => {
                        setLinkUrl(event.target.value);
                        setLinkError("");
                      }}
                      placeholder="https://example.com or /contact"
                      type="text"
                      value={linkUrl}
                    />
                  </label>
                  {linkError && (
                    <small className={styles.error} role="alert">
                      {linkError}
                    </small>
                  )}
                  <div className={styles.markdownInsertActions}>
                    <button
                      className={styles.primaryButton}
                      onClick={insertLink}
                      type="button"
                    >
                      Insert link
                    </button>
                    <button
                      className={styles.textButton}
                      onClick={() => {
                        setLinkPanelOpen(false);
                        setLinkError("");
                      }}
                      type="button"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
              {imagePanelOpen && (
                <div className={styles.markdownInsertPanel}>
                  <p>
                    Choose an existing image or upload a file. After upload,
                    click Insert image in story to add it at the editor cursor.
                  </p>
                  <MediaPathPicker
                    label="Inline story image"
                    onChange={setInlineImagePath}
                    value={inlineImagePath}
                  />
                  <label className={styles.markdownInsertField}>
                    <span>Image description (alt text)</span>
                    <input
                      maxLength={300}
                      onChange={(event) => setInlineImageAlt(event.target.value)}
                      placeholder="Describe the image for accessibility"
                      value={inlineImageAlt}
                    />
                  </label>
                  <div className={styles.markdownInsertActions}>
                    <button
                      className={styles.primaryButton}
                      disabled={!inlineImagePath}
                      onClick={insertInlineImage}
                      type="button"
                    >
                      Insert image in story
                    </button>
                    <button
                      className={styles.textButton}
                      onClick={() => {
                        setImagePanelOpen(false);
                        setInlineImagePath("");
                        setInlineImageAlt("");
                      }}
                      type="button"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
              <textarea
                aria-label="Story content in Markdown"
                className={styles.markdownTextarea}
                maxLength={50_000}
                onChange={(event) => setBody(event.target.value)}
                placeholder="Write the story. Use blank lines between paragraphs, or use the toolbar to format, link, and insert images."
                ref={bodyEditor}
                required={status === "PUBLISHED" || status === "SCHEDULED"}
                rows={14}
                value={body}
              />
            </>
          ) : (
            <div className={styles.markdownEditorPreview}>
              {body.trim() ? (
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{body}</ReactMarkdown>
              ) : (
                <p>Write some content to preview it here.</p>
              )}
            </div>
          )}
          <small>
            Use blank lines between paragraphs and ## for section headings.
            Markdown is rendered safely; raw HTML is not allowed.
          </small>
        </div>
        <fieldset className={`${styles.jsonField} ${styles.storyTagField}`}>
          <legend>Topics (optional)</legend>
          {tags.length === 0 ? (
            <small>
              Add topics in Stories → Taxonomies before assigning them.
            </small>
          ) : (
            <div className={styles.storyTagOptions}>
              {tags.map((tag) => (
                <label key={tag.id}>
                  <input
                    checked={tagIds.includes(tag.id)}
                    name="tagIds"
                    onChange={(event) => {
                      setTagIds((current) =>
                        event.target.checked
                          ? [...current, tag.id]
                          : current.filter((id) => id !== tag.id),
                      );
                    }}
                    type="checkbox"
                    value={tag.id}
                  />
                  <span>{tag.name}</span>
                </label>
              ))}
            </div>
          )}
          <small>
            Choose up to 10 topics to organize and filter stories. These are not
            SEO keywords.
          </small>
        </fieldset>
        <div className={styles.jsonField}>
          <span>Featured image (cover)</span>
          <small className={styles.helperText}>
            Shown above the article and on story cards. Use Insert image to add
            separate images inside the story body.
          </small>
          <MediaPathPicker
            label="Featured image"
            onChange={setImagePath}
            onSelectionPendingChange={setCoverUploadPending}
            value={imagePath}
          />
          {coverUploadPending && (
            <small className={styles.warningText} role="status">
              Upload and select this image before saving the story.
            </small>
          )}
          {!imagePath && needsFeaturedImage && !coverUploadPending && (
            <small className={styles.warningText} role="status">
              A featured image is required before this story can be published.
            </small>
          )}
        </div>
        <label className={styles.jsonField}>
          <span>Cover image description</span>
          <input
            maxLength={300}
            name="imageAlt"
            onChange={(event) => setImageAlt(event.target.value)}
            placeholder="Describe the image for accessibility"
            value={imageAlt}
          />
        </label>
        <label className={styles.jsonField}>
          <span>Publishing status</span>
          <select
            name="status"
            onChange={(event) => {
              const nextStatus = event.target.value as typeof status;
              setStatus(nextStatus);
              if (
                nextStatus === "PUBLISHED" &&
                (!publishAt ||
                  new Date(`${publishAt}:00Z`).getTime() > Date.now())
              ) {
                setPublishAt(utcDateTimeValue(new Date().toISOString()));
              }
            }}
            value={status}
          >
            <option value="DRAFT">Draft</option>
            <option value="SCHEDULED">Scheduled</option>
            <option value="PUBLISHED">Published</option>
            <option value="ARCHIVED">Archived</option>
          </select>
        </label>
        <label className={styles.jsonField}>
          <span>
            {status === "SCHEDULED"
              ? "Publish date and time (UTC)"
              : "Publish date (UTC)"}
          </span>
          <input
            onChange={(event) => setPublishAt(event.target.value)}
            type="datetime-local"
            value={publishAt}
          />
          <small>
            {status === "SCHEDULED"
              ? "The story appears automatically at the selected UTC time."
              : "Required for published stories. Drafts remain private."}
          </small>
        </label>
      </div>

      <section className={styles.storySeoSection} aria-labelledby="story-seo-title">
        <div>
          <h3 id="story-seo-title">Search engine optimization (SEO)</h3>
          <p>
            Optional search and social preview details. Leave blank to use the
            story title and summary.
          </p>
        </div>
        <div className={styles.storySeoGrid}>
          <label className={styles.jsonField}>
            <span>SEO title</span>
            <input
              maxLength={180}
              name="seoTitle"
              onChange={(event) => setSeoTitle(event.target.value)}
              placeholder="Defaults to the story title"
              value={seoTitle}
            />
            <small>{seoTitle.length}/180 characters</small>
          </label>
          <label className={styles.jsonField}>
            <span>SEO description</span>
            <textarea
              maxLength={320}
              name="seoDescription"
              onChange={(event) => setSeoDescription(event.target.value)}
              placeholder="Defaults to the story summary"
              rows={3}
              value={seoDescription}
            />
            <small>{seoDescription.length}/320 characters</small>
          </label>
        </div>
      </section>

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
        <p>
          {story
            ? `Last edited ${new Date(story.updatedAt).toLocaleString("en-IN")}`
            : "Save as a draft first to preview before publishing."}
        </p>
        <button
          disabled={pending || coverUploadPending}
          type="submit"
        >
          {pending
            ? "Saving…"
            : status === "SCHEDULED"
              ? "Schedule story"
              : status === "PUBLISHED"
                ? "Publish story"
                : status === "ARCHIVED"
                  ? "Archive story"
                  : "Save draft"}
        </button>
      </div>
    </form>
  );
}

function StoryRevisionRestoreButton({
  revisionId,
  storyId,
}: {
  revisionId: string;
  storyId: string;
}) {
  const [state, formAction, pending] = useActionState(restoreStoryRevision, {});
  return (
    <form action={formAction} className={styles.revisionRestoreForm}>
      <input name="id" type="hidden" value={storyId} />
      <input name="revisionId" type="hidden" value={revisionId} />
      <button
        className={styles.textButton}
        disabled={pending}
        onClick={(event) => {
          if (!window.confirm("Restore this story version? The current version will be saved first.")) {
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

function DeleteStoryButton({
  story,
  onDeleted,
}: {
  story: AdminStoryItem;
  onDeleted: () => void;
}) {
  const deleteAction = useCallback(
    async (previousState: FormState, formData: FormData) => {
      const result = await deleteStory(previousState, formData);
      if (result.success) {
        onDeleted();
      }
      return result;
    },
    [onDeleted],
  );
  const [state, formAction, pending] = useActionState(deleteAction, {});
  return (
    <form
      action={formAction}
      className={styles.storyDeleteForm}
      onSubmit={(event) => {
        if (
          !window.confirm(
            `Permanently delete "${story.title}"? This removes the public story, but its saved revisions and an activity record are retained.`,
          )
        ) {
          event.preventDefault();
        }
      }}
    >
      <input name="id" type="hidden" value={story.id} />
      <button className={styles.dangerTextButton} disabled={pending} type="submit">
        {pending ? "Deleting…" : "Permanently delete story"}
      </button>
      {state.error && <small className={styles.error} role="alert">{state.error}</small>}
      {state.success && <small className={styles.success} role="status">{state.success}</small>}
    </form>
  );
}

export default function StoryManager({
  stories,
  categories,
  tags,
  searchTerm,
  currentPage,
  pageCount,
  totalCount,
}: {
  stories: AdminStoryItem[];
  categories: StoryCategoryOption[];
  tags: StoryTagOption[];
  searchTerm: string;
  currentPage: number;
  pageCount: number;
  totalCount: number;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const selectedStory = stories.find((story) => story.id === selectedId) ?? null;
  const backToStories = useCallback(() => {
    setSelectedId(null);
    setCreating(false);
  }, []);

  if (creating || selectedStory) {
    return (
      <>
        <StoryForm
          key={selectedStory?.id ?? "new-story"}
          categories={categories}
          onBack={backToStories}
          story={selectedStory}
          tags={tags}
        />
        {selectedStory && (
          <div className={styles.storyFormExtras}>
            {selectedStory.revisions.length > 0 && (
              <section className={styles.revisionHistory} aria-label="Story revisions">
                <h3>Recent saved versions</h3>
                <p>Restoring a version preserves the current story as another revision.</p>
                <ul>
                  {selectedStory.revisions.map((revision) => (
                    <li key={revision.id}>
                      <span>{new Date(revision.createdAt).toLocaleString("en-IN")}</span>
                      <StoryRevisionRestoreButton
                        revisionId={revision.id}
                        storyId={selectedStory.id}
                      />
                    </li>
                  ))}
                </ul>
              </section>
            )}
            <DeleteStoryButton onDeleted={backToStories} story={selectedStory} />
          </div>
        )}
      </>
    );
  }

  return (
    <div className={styles.storyManager}>
      <div className={styles.cmsToolbar}>
        <form action="/admin" className={styles.pageSearchForm} method="get">
          <input name="view" type="hidden" value="stories" />
          <input name="storyPage" type="hidden" value="1" />
          <label className={styles.pageSearch}>
            <span>Find a story</span>
            <input
              defaultValue={searchTerm}
              maxLength={100}
              name="storySearch"
              placeholder="Search title, URL, category or tag"
              type="search"
            />
          </label>
          <button className={styles.secondaryButton} type="submit">
            Search
          </button>
          {searchTerm && (
            <Link className={styles.textButton} href="/admin?view=stories">
              Clear
            </Link>
          )}
        </form>
        <button
          className={styles.primaryButton}
          onClick={() => setCreating(true)}
          type="button"
        >
          + New story
        </button>
      </div>
      {stories.length === 0 ? (
        <div className={styles.storyEmptyState}>
          <strong>{totalCount ? "No stories on this page" : "No stories yet"}</strong>
          <p>
            {totalCount
              ? "Try another search or return to an earlier page."
              : "Create an impact story, case study, or news post. Drafts stay private until published."}
          </p>
          {!totalCount && (
            <button
              className={styles.primaryButton}
              onClick={() => setCreating(true)}
              type="button"
            >
              Create your first story
            </button>
          )}
        </div>
      ) : (
        <div className={styles.storyTableWrap}>
          <table className={styles.storyTable}>
            <thead>
              <tr>
                <th scope="col">Story</th>
                <th scope="col">Type</th>
                <th scope="col">Status</th>
                <th scope="col">Last edited</th>
                <th scope="col"><span className={styles.srOnly}>Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {stories.map((story) => (
                <tr key={story.id}>
                  <td>
                    <strong>{story.title || "Untitled story"}</strong>
                    <small>/stories/{story.slug}</small>
                    {!story.imagePath && (
                      <small className={styles.storyImageMissing}>
                        Featured image needed
                      </small>
                    )}
                  </td>
                  <td>{story.type.replaceAll("_", " ").toLowerCase()}</td>
                  <td>
                    <span
                      className={styles.storyStatus}
                      data-status={story.status.toLowerCase()}
                    >
                      {story.status.charAt(0) + story.status.slice(1).toLowerCase()}
                    </span>
                  </td>
                  <td>{new Date(story.updatedAt).toLocaleDateString("en-IN")}</td>
                  <td>
                    <div className={styles.storyRowActions}>
                      <Link
                        className={styles.secondaryButton}
                        href={
                          story.status === "PUBLISHED"
                            ? `/stories/${encodeURIComponent(story.slug)}`
                            : `/admin/story-preview/${encodeURIComponent(story.slug)}`
                        }
                        rel="noreferrer"
                        target="_blank"
                      >
                        {story.status === "PUBLISHED" ? "View" : "Preview"}
                      </Link>
                      <button
                        className={styles.textButton}
                        onClick={() => {
                          setCreating(false);
                          setSelectedId(story.id);
                        }}
                        type="button"
                      >
                        Edit
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {pageCount > 1 && (
        <nav className={styles.storyPagination} aria-label="Admin story pagination">
          {currentPage > 1 ? (
            <Link
              href={`/admin?view=stories&storyPage=${currentPage - 1}${searchTerm ? `&storySearch=${encodeURIComponent(searchTerm)}` : ""}`}
            >
              ← Previous
            </Link>
          ) : (
            <span aria-disabled="true">← Previous</span>
          )}
          <span>
            Page {currentPage} of {pageCount} · {totalCount} stories
          </span>
          {currentPage < pageCount ? (
            <Link
              href={`/admin?view=stories&storyPage=${currentPage + 1}${searchTerm ? `&storySearch=${encodeURIComponent(searchTerm)}` : ""}`}
            >
              Next →
            </Link>
          ) : (
            <span aria-disabled="true">Next →</span>
          )}
        </nav>
      )}
    </div>
  );
}
