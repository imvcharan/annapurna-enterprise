"use client";

import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useActionState, useMemo, useState } from "react";
import { saveStory } from "@/app/admin/story-actions";
import MediaPathPicker, {
  type SelectableMediaAsset,
} from "@/components/admin/media-path-picker";
import type { FormState } from "@/lib/form-state";
import type { AdminStory } from "@/lib/stories";
import styles from "@/app/admin/admin.module.css";

export type AdminStoryItem = Omit<AdminStory, "publishedAt" | "updatedAt"> & {
  publishedAt: string | null;
  updatedAt: string;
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

function StoryForm({
  story,
  mediaAssets,
  categories,
  onBack,
}: {
  story: AdminStoryItem | null;
  mediaAssets: SelectableMediaAsset[];
  categories: string[];
  onBack: () => void;
}) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(
    saveStory,
    {},
  );
  const [title, setTitle] = useState(story?.title ?? "");
  const [slug, setSlug] = useState(story?.slug ?? "");
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(Boolean(story?.slug));
  const [body, setBody] = useState(story?.body ?? "");
  const [bodyMode, setBodyMode] = useState<"write" | "preview">("write");
  const [imagePath, setImagePath] = useState(story?.imagePath ?? "");
  const [status, setStatus] = useState(story?.status ?? "DRAFT");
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

  return (
    <form action={formAction} className={styles.storyForm}>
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
          <select defaultValue={story?.type ?? "NEWS"} name="type">
            <option value="NEWS">News</option>
            <option value="IMPACT_STORY">Impact story</option>
            <option value="CASE_STUDY">Case study</option>
          </select>
        </label>
        <label className={styles.jsonField}>
          <span>Category</span>
          <input
            defaultValue={story?.category ?? ""}
            list="story-category-options"
            maxLength={80}
            name="category"
            placeholder="e.g. Disaster response"
          />
          <datalist id="story-category-options">
            {categories.map((category) => (
              <option key={category} value={category} />
            ))}
          </datalist>
        </label>
        <label className={`${styles.jsonField} ${styles.storyWideField}`}>
          <span>Short summary</span>
          <textarea
            defaultValue={story?.excerpt ?? ""}
            maxLength={500}
            name="excerpt"
            placeholder="A clear summary for story cards and search results."
            required={status === "PUBLISHED" || status === "SCHEDULED"}
            rows={3}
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
            <textarea
              aria-label="Story content in Markdown"
              maxLength={50_000}
              onChange={(event) => setBody(event.target.value)}
              placeholder="Write the story using Markdown. Use ## for section headings, - for lists, and [text](https://example.com) for links."
              required={status === "PUBLISHED" || status === "SCHEDULED"}
              rows={14}
              value={body}
            />
          ) : (
            <div className={styles.markdownEditorPreview}>
              {body.trim() ? (
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{body}</ReactMarkdown>
              ) : (
                <p>Write some content to preview it here.</p>
              )}
            </div>
          )}
          <small>Markdown is rendered safely; raw HTML is not allowed.</small>
        </div>
        <label className={styles.jsonField}>
          <span>Tags</span>
          <input
            defaultValue={story?.tags.join(", ") ?? ""}
            maxLength={500}
            name="tags"
            placeholder="education, community"
          />
          <small>Separate up to 10 tags with commas.</small>
        </label>
        <div className={styles.jsonField}>
          <span>Cover image</span>
          <MediaPathPicker
            assets={mediaAssets}
            label="Cover image path"
            onChange={setImagePath}
            value={imagePath}
          />
        </div>
        <label className={styles.jsonField}>
          <span>Cover image description</span>
          <input
            defaultValue={story?.imageAlt ?? ""}
            maxLength={300}
            name="imageAlt"
            placeholder="Describe the image for accessibility"
          />
        </label>
        <label className={styles.jsonField}>
          <span>Search title</span>
          <input
            defaultValue={story?.seoTitle ?? ""}
            maxLength={180}
            name="seoTitle"
            placeholder="Optional; defaults to the story title"
          />
        </label>
        <label className={styles.jsonField}>
          <span>Search description</span>
          <textarea
            defaultValue={story?.seoDescription ?? ""}
            maxLength={320}
            name="seoDescription"
            placeholder="Optional; defaults to the summary"
            rows={3}
          />
        </label>
        <label className={styles.jsonField}>
          <span>Publishing status</span>
          <select
            onChange={(event) => {
              const nextStatus = event.target.value as typeof status;
              setStatus(nextStatus);
              if (
                nextStatus === "PUBLISHED" &&
                (!publishAt || new Date(publishAt).getTime() > Date.now())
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
        <button disabled={pending} type="submit">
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

export default function StoryManager({
  stories,
  mediaAssets,
  searchTerm,
  currentPage,
  pageCount,
  totalCount,
}: {
  stories: AdminStoryItem[];
  mediaAssets: SelectableMediaAsset[];
  searchTerm: string;
  currentPage: number;
  pageCount: number;
  totalCount: number;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const selectedStory = stories.find((story) => story.id === selectedId) ?? null;
  const categories = Array.from(
    new Set(stories.map((story) => story.category).filter((value): value is string => Boolean(value))),
  ).sort((left, right) => left.localeCompare(right));

  if (creating || selectedStory) {
    return (
      <StoryForm
        key={selectedStory?.id ?? "new-story"}
        categories={categories}
        mediaAssets={mediaAssets}
        onBack={() => {
          setSelectedId(null);
          setCreating(false);
        }}
        story={selectedStory}
      />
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
