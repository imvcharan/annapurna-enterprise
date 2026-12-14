import type { Metadata } from "next";
import { connection } from "next/server";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import {
  getPublicStories,
  getPublicStoryTaxonomy,
} from "@/lib/stories";
import { STORY_COVER_FALLBACK } from "@/lib/story-presentation";
import styles from "@/components/site/story-content.module.css";

export const metadata: Metadata = {
  title: "News & impact stories",
  description:
    "Read updates, case studies, and impact stories from Annapurna Enterprises and its community partners.",
  alternates: { canonical: "/stories" },
};

function typeLabel(type: string) {
  if (type === "IMPACT_STORY") return "Impact story";
  if (type === "CASE_STUDY") return "Case study";
  return "News";
}

type StoriesSearchParams = Promise<{
  page?: string | string[];
  q?: string | string[];
  category?: string | string[];
  tag?: string | string[];
}>;

function storiesHref(
  page: number,
  search: string,
  category: string,
  tag: string,
) {
  const params = new URLSearchParams();
  if (search) {
    params.set("q", search);
  }
  if (category) {
    params.set("category", category);
  }
  if (tag) {
    params.set("tag", tag);
  }
  params.set("page", String(page));
  return `/stories?${params.toString()}`;
}

async function StoriesContent({
  searchParams,
}: {
  searchParams: StoriesSearchParams;
}) {
  await connection();
  const params = await searchParams;
  const rawPage = Array.isArray(params.page) ? "" : params.page ?? "";
  const parsedPage = Number(rawPage);
  const requestedPage =
    Number.isSafeInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const rawSearch = Array.isArray(params.q) ? "" : params.q ?? "";
  const search = rawSearch.trim().slice(0, 100);
  const rawCategory = Array.isArray(params.category) ? "" : params.category ?? "";
  const category = rawCategory.trim().slice(0, 120);
  const rawTag = Array.isArray(params.tag) ? "" : params.tag ?? "";
  const tag = rawTag.trim().slice(0, 120);
  const taxonomy = await getPublicStoryTaxonomy();
  const selectedCategory = taxonomy.categories.some(
    (option) => option.slug === category,
  )
    ? category
    : "";
  const selectedTag = taxonomy.tags.some((option) => option.slug === tag)
    ? tag
    : "";
  const { stories, total, page, totalPages } = await getPublicStories(
    requestedPage,
    search,
    selectedCategory,
    selectedTag,
  );

  return (
    <main className={styles.main} id="main-content">
      <section className={styles.listing} aria-labelledby="stories-title">
        <header className={styles.listingHeader}>
          <p className={styles.listingKicker}>Newsroom &amp; impact</p>
          <h1 id="stories-title">Stories from the field</h1>
          <p>
            Updates, practical learnings, and the people behind our work with
            communities across India.
          </p>
        </header>
        <form action="/stories" className={styles.storySearch} method="get">
          <label>
            <span>Search stories</span>
            <input
              maxLength={100}
              name="q"
              placeholder="Search title, summary, or category"
              type="search"
              defaultValue={search}
            />
          </label>
          <div className={styles.storyFilterGroup}>
            <label>
              <span>Category</span>
              <select defaultValue={selectedCategory} name="category">
                <option value="">All categories</option>
                {taxonomy.categories.map((option) => (
                  <option key={option.slug} value={option.slug}>
                    {option.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>Topic</span>
              <select defaultValue={selectedTag} name="tag">
                <option value="">All topics</option>
                {taxonomy.tags.map((option) => (
                  <option key={option.slug} value={option.slug}>
                    {option.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className={styles.storySearchActions}>
            <button type="submit">Apply filters</button>
            {(search || selectedCategory || selectedTag) && (
              <Link href="/stories">Clear</Link>
            )}
          </div>
        </form>
        {stories.length === 0 ? (
          <div className={styles.emptyStories}>
            <p>
              {search || category || tag
                ? "No stories match these filters. Try another term or clear the filters."
                : "New stories are on the way. In the meantime, explore our existing impact stories and case studies."}
            </p>
            {search || category || tag ? (
              <Link href="/stories">Clear filters</Link>
            ) : (
              <Link href="/impact">Explore impact stories →</Link>
            )}
          </div>
        ) : (
          <>
            <p className={styles.storyResultCount}>
              {total} {total === 1 ? "story" : "stories"}
              {search ? ` matching “${search}”` : ""}
            </p>
            <div className={styles.storyGrid}>
              {stories.map((story) => (
                <Link
                  className={styles.storyCard}
                  href={`/stories/${story.slug}`}
                  key={story.id}
                >
                  <div className={styles.storyCardImage}>
                    <Image
                      alt={story.imagePath ? story.imageAlt ?? "" : ""}
                      fill
                      sizes="(max-width: 620px) 100vw, (max-width: 900px) 50vw, 33vw"
                      src={story.imagePath ?? STORY_COVER_FALLBACK}
                      unoptimized
                    />
                  </div>
                  <div className={styles.storyCardContent}>
                    <div className={styles.storyCardMeta}>
                      <span>{typeLabel(story.type)}</span>
                      {story.category && <span>· {story.category.name}</span>}
                      {story.publishedAt && (
                        <time dateTime={story.publishedAt.toISOString()}>
                          ·{" "}
                          {story.publishedAt.toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                            timeZone: "UTC",
                          })}
                        </time>
                      )}
                    </div>
                    <h2>{story.title}</h2>
                    <p>{story.excerpt}</p>
                    <span className={styles.storyCardAction}>Read story →</span>
                  </div>
                </Link>
              ))}
            </div>
            <p className={styles.legacyStoryLink}>
              Explore existing case studies on our{" "}
              <Link href="/impact">impact stories page</Link>.
            </p>
            {totalPages > 1 && (
              <nav className={styles.storyPagination} aria-label="Story pagination">
                  {page > 1 ? (
                    <Link
                      href={storiesHref(page - 1, search, selectedCategory, selectedTag)}
                    >
                      ← Previous
                    </Link>
                ) : (
                  <span aria-disabled="true">← Previous</span>
                )}
                <span>
                  Page {page} of {totalPages}
                </span>
                {page < totalPages ? (
                  <Link
                    href={storiesHref(page + 1, search, selectedCategory, selectedTag)}
                  >
                    Next →
                  </Link>
                ) : (
                  <span aria-disabled="true">Next →</span>
                )}
              </nav>
            )}
          </>
        )}
      </section>
    </main>
  );
}

export default function StoriesPage({
  searchParams,
}: {
  searchParams: StoriesSearchParams;
}) {
  return (
    <Suspense
      fallback={
        <main className={styles.main} id="main-content">
        <div className={styles.loadingState} role="status">
          <span className={styles.loadingSpinner} aria-hidden="true" />
          <span>Loading stories…</span>
        </div>
        </main>
      }
    >
      <StoriesContent searchParams={searchParams} />
    </Suspense>
  );
}
