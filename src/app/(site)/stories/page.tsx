import type { Metadata } from "next";
import { connection } from "next/server";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { getPublicStories } from "@/lib/stories";
import styles from "@/components/site/story-content.module.css";

export const metadata: Metadata = {
  title: "News & impact stories | Annapurna Enterprises",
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
}>;

function storiesHref(page: number, search: string) {
  const params = new URLSearchParams();
  if (search) {
    params.set("q", search);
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
  const parsedPage = Number.parseInt(rawPage, 10);
  const requestedPage =
    Number.isSafeInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const rawSearch = Array.isArray(params.q) ? "" : params.q ?? "";
  const search = rawSearch.trim().slice(0, 100);
  const { stories, total, page, totalPages } = await getPublicStories(
    requestedPage,
    search,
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
          <button type="submit">Search</button>
          {search && <Link href="/stories">Clear</Link>}
        </form>
        {stories.length === 0 ? (
          <div className={styles.emptyStories}>
            <p>
              {search
                ? "No stories match your search. Try another term or clear the search."
                : "New stories are on the way. In the meantime, explore our existing impact stories and case studies."}
            </p>
            {search ? (
              <Link href="/stories">Clear search</Link>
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
                  {story.imagePath && (
                    <div className={styles.storyCardImage}>
                      <Image
                        alt={story.imageAlt ?? ""}
                        fill
                        sizes="(max-width: 620px) 100vw, (max-width: 900px) 50vw, 33vw"
                        src={story.imagePath}
                        unoptimized
                      />
                    </div>
                  )}
                  <div className={styles.storyCardContent}>
                    <div className={styles.storyCardMeta}>
                      <span>{typeLabel(story.type)}</span>
                      {story.category && <span>· {story.category}</span>}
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
                  <Link href={storiesHref(page - 1, search)}>← Previous</Link>
                ) : (
                  <span aria-disabled="true">← Previous</span>
                )}
                <span>
                  Page {page} of {totalPages}
                </span>
                {page < totalPages ? (
                  <Link href={storiesHref(page + 1, search)}>Next →</Link>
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
          <p role="status">Loading stories…</p>
        </main>
      }
    >
      <StoriesContent searchParams={searchParams} />
    </Suspense>
  );
}
