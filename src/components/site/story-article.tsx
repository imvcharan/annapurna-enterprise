import Image from "next/image";
import Link from "next/link";
import { STORY_COVER_FALLBACK } from "@/lib/story-presentation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { ReactNode } from "react";
import type { PublicStory } from "@/lib/stories";
import styles from "./story-content.module.css";

function storyTypeLabel(type: PublicStory["type"]) {
  if (type === "IMPACT_STORY") return "Impact story";
  if (type === "CASE_STUDY") return "Case study";
  return "News";
}

export default function StoryArticle({
  story,
  previewNotice,
}: {
  story: PublicStory;
  previewNotice?: ReactNode;
}) {
  return (
    <main className={styles.main} id="main-content">
      {previewNotice}
      <article className={styles.article}>
        <nav className={styles.breadcrumbs} aria-label="Breadcrumb">
          <Link href="/stories">Stories</Link>
          <span aria-hidden="true">/</span>
          <span>{storyTypeLabel(story.type)}</span>
        </nav>
        <div className={styles.articleLayout}>
          <div className={styles.articleMain}>
            <header className={styles.header}>
              <h1>{story.title}</h1>
              <p className={styles.excerpt}>{story.excerpt}</p>
            </header>
            <div className={styles.cover}>
              <Image
                alt={story.imagePath ? story.imageAlt ?? "" : ""}
                fill
                priority
                sizes="(max-width: 980px) 100vw, (max-width: 1400px) 70vw, 840px"
                src={story.imagePath ?? STORY_COVER_FALLBACK}
                unoptimized
              />
            </div>
            <div className={styles.body}>
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {story.body}
              </ReactMarkdown>
            </div>
            <footer className={styles.articleFooter}>
              <Link href="/stories">← Back to stories</Link>
            </footer>
          </div>
          <aside className={styles.sidebar} aria-label="Story information">
            <section className={styles.sidebarCard}>
              <p className={styles.sidebarEyebrow}>Story details</p>
              <dl className={styles.storyDetails}>
                <div>
                  <dt>Type</dt>
                  <dd>{storyTypeLabel(story.type)}</dd>
                </div>
                {story.category && (
                  <div>
                    <dt>Category</dt>
                    <dd>
                      <Link
                        href={`/stories?category=${encodeURIComponent(story.category.slug)}`}
                      >
                        {story.category.name}
                      </Link>
                    </dd>
                  </div>
                )}
                {story.publishedAt && (
                  <div>
                    <dt>Published</dt>
                    <dd>
                      <time dateTime={story.publishedAt.toISOString()}>
                        {story.publishedAt.toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                          timeZone: "UTC",
                        })}
                      </time>
                    </dd>
                  </div>
                )}
              </dl>
              {story.tags.length > 0 && (
                <div className={styles.sidebarTopics}>
                  <h2>Topics</h2>
                  <ul>
                    {story.tags.map((tag) => (
                      <li key={tag.slug}>
                        <Link href={`/stories?tag=${encodeURIComponent(tag.slug)}`}>
                          {tag.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
            <section className={styles.sidebarCallout}>
              <h2>Planning a project?</h2>
              <p>
                Talk with our team about dependable supplies, logistics, and
                on-ground support.
              </p>
              <Link href="/contact">Talk to our team <span aria-hidden="true">→</span></Link>
            </section>
          </aside>
        </div>
      </article>
    </main>
  );
}
