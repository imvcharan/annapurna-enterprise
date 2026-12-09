import type { Metadata } from "next";
import { connection } from "next/server";
import { notFound, permanentRedirect } from "next/navigation";
import { Suspense } from "react";
import StoryArticle from "@/components/site/story-article";
import { SITE_NAME, SITE_URL } from "@/lib/seo";
import {
  getPublicStoryBySlug,
  getPublicStoryRedirect,
} from "@/lib/stories";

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
  const image = story.imagePath
    ? new URL(story.imagePath, SITE_URL).toString()
    : undefined;

  return {
    title: `${title} | ${SITE_NAME}`,
    description,
    alternates: { canonical },
    openGraph: {
      type: "article",
      url: canonical,
      siteName: SITE_NAME,
      title,
      description,
      ...(image ? { images: [{ url: image, alt: story.imageAlt ?? "" }] } : {}),
      ...(story.publishedAt
        ? { publishedTime: story.publishedAt.toISOString() }
        : {}),
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title,
      description,
      ...(image ? { images: [image] } : {}),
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
        <main id="main-content">
          <p role="status">Loading story…</p>
        </main>
      }
    >
      <StoryContent params={params} />
    </Suspense>
  );
}
