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
  const story = await prisma.storyPost.findUnique({ where: { slug } });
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
      story={story}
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
