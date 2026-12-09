import Image from "next/image";
import Link from "next/link";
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
        <header className={styles.header}>
          <div className={styles.meta}>
            <span>{storyTypeLabel(story.type)}</span>
            {story.category && (
              <Link href={`/stories?category=${encodeURIComponent(story.category.slug)}`}>
                {story.category.name}
              </Link>
            )}
            {story.publishedAt && (
              <time dateTime={story.publishedAt.toISOString()}>
                {story.publishedAt.toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                  timeZone: "UTC",
                })}
              </time>
            )}
          </div>
          <h1>{story.title}</h1>
          <p className={styles.excerpt}>{story.excerpt}</p>
        </header>
        {story.imagePath && (
          <div className={styles.cover}>
            <Image
              alt={story.imageAlt ?? ""}
              fill
              priority
              sizes="(max-width: 760px) 100vw, 1080px"
              src={story.imagePath}
              unoptimized
            />
          </div>
        )}
        <div className={styles.body}>
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{story.body}</ReactMarkdown>
        </div>
        {story.tags.length > 0 && (
          <ul className={styles.tags} aria-label="Story topics">
            {story.tags.map((tag) => (
              <li key={tag.slug}>
                <Link href={`/stories?tag=${encodeURIComponent(tag.slug)}`}>
                  {tag.name}
                </Link>
              </li>
            ))}
          </ul>
        )}
        <footer className={styles.articleFooter}>
          <Link href="/stories">← Back to stories</Link>
        </footer>
      </article>
    </main>
  );
}
