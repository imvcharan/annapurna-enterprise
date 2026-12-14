import type { Metadata } from "next";
import { connection } from "next/server";
import { notFound, permanentRedirect } from "next/navigation";
import { Suspense } from "react";
import StoryArticle from "@/components/site/story-article";
import styles from "@/components/site/story-content.module.css";
import { SITE_NAME, SITE_URL } from "@/lib/seo";
import {
  getPublicStoryBySlug,
  getPublicStoryRedirect,
} from "@/lib/stories";
import { STORY_COVER_FALLBACK } from "@/lib/story-presentation";

type StoryRouteProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: StoryRouteProps): Promise<Metadata> {
  const { slug } = await params;
  const story = await getPublicStoryBySlug(slug);
  if (!story) {
    const redirect = await getPublicStoryRedirect(slug);
    if (redirect) {
      return {
        alternates: { canonical: `/stories/${redirect.toSlug}` },
        robots: { index: false, follow: true },
      };
    }
    return {
      title: "Story not found",
      robots: { index: false, follow: false },
    };
  }

  const title = story.seoTitle || story.title;
  const description = story.seoDescription || story.excerpt;
  const canonical = `/stories/${story.slug}`;
  const image = new URL(
    story.imagePath ?? STORY_COVER_FALLBACK,
    SITE_URL,
  ).toString();

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      type: "article",
      url: canonical,
      siteName: SITE_NAME,
      title,
      description,
      images: [
        {
          url: image,
          alt: story.imagePath ? story.imageAlt ?? "" : "",
        },
      ],
      ...(story.publishedAt
        ? { publishedTime: story.publishedAt.toISOString() }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

async function StoryContent({ params }: StoryRouteProps) {
  await connection();
  const { slug } = await params;
  const story = await getPublicStoryBySlug(slug);
  if (!story) {
    const redirect = await getPublicStoryRedirect(slug);
    if (redirect) {
      permanentRedirect(`/stories/${redirect.toSlug}`);
    }
    notFound();
  }

  return <StoryArticle story={story} />;
}

export default function StoryPage({ params }: StoryRouteProps) {
  return (
    <Suspense
      fallback={
        <main className={styles.main} id="main-content">
          <div className={styles.loadingState} role="status">
            <span className={styles.loadingSpinner} aria-hidden="true" />
            <span>Loading story…</span>
          </div>
        </main>
      }
    >
      <StoryContent params={params} />
    </Suspense>
  );
}
