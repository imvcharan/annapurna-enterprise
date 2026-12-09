import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import StoryArticle from "@/components/site/story-article";
import { requireContentEditor } from "@/lib/admin-session";
import { prisma } from "@/lib/prisma";
import styles from "@/components/site/story-content.module.css";

export const metadata: Metadata = {
  title: "Story preview | Website admin",
  robots: { index: false, follow: false },
};

async function StoryPreviewContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  await requireContentEditor();
  const { slug } = await params;
  const story = await prisma.storyPost.findUnique({
    where: { slug },
    select: {
      title: true,
      slug: true,
      excerpt: true,
      body: true,
      type: true,
      category: { select: { name: true, slug: true } },
      tags: {
        orderBy: { tag: { name: "asc" } },
        select: { tag: { select: { name: true, slug: true } } },
      },
      imagePath: true,
      imageAlt: true,
      seoTitle: true,
      seoDescription: true,
      publishedAt: true,
    },
  });
  if (!story) {
    notFound();
  }

  return (
    <StoryArticle
      previewNotice={
        <div className={styles.previewNotice} role="status">
          Private preview — this story is not public yet.
          <Link href={`/admin?view=stories`}>Return to story editor</Link>
        </div>
      }
      story={{
        ...story,
        tags: story.tags.map(({ tag }) => tag),
      }}
    />
  );
}

export default function StoryPreviewPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className={styles.main}>
          <p role="status">Loading story preview…</p>
        </main>
      }
    >
      <StoryPreviewContent params={params} />
    </Suspense>
  );
}
