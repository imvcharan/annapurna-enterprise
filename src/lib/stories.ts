import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { StoryStatus, StoryType } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export type AdminStory = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  type: StoryType;
  category: string | null;
  tags: string[];
  imagePath: string | null;
  imageAlt: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  status: StoryStatus;
  publishedAt: Date | null;
  updatedAt: Date;
};

export type PublicStory = {
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  type: StoryType;
  category: string | null;
  tags: string[];
  imagePath: string | null;
  imageAlt: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  publishedAt: Date | null;
};

const publicStoryFilter = (now: Date) => ({
  OR: [
    { status: "PUBLISHED" as const, publishedAt: { lte: now } },
    { status: "SCHEDULED" as const, publishedAt: { lte: now } },
  ],
});

const publicStoryPageSize = 12;

export async function getPublicStories(page: number, searchTerm: string) {
  "use cache";
  cacheLife("seconds");
  cacheTag("stories");

  const search = searchTerm.trim().slice(0, 100);
  const visibility = publicStoryFilter(new Date());
  const where = search
    ? {
        AND: [
          visibility,
          {
            OR: [
              { title: { contains: search, mode: "insensitive" as const } },
              { excerpt: { contains: search, mode: "insensitive" as const } },
              { category: { contains: search, mode: "insensitive" as const } },
            ],
          },
        ],
      }
    : visibility;
  const total = await prisma.storyPost.count({ where });
  const totalPages = Math.max(1, Math.ceil(total / publicStoryPageSize));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const stories = await prisma.storyPost.findMany({
    where,
    orderBy: [{ publishedAt: "desc" }, { id: "desc" }],
    skip: (currentPage - 1) * publicStoryPageSize,
    take: publicStoryPageSize,
    select: {
      id: true,
      title: true,
      slug: true,
      excerpt: true,
      type: true,
      category: true,
      imagePath: true,
      imageAlt: true,
      publishedAt: true,
      updatedAt: true,
    },
  });

  return { stories, total, page: currentPage, totalPages, search };
}

export async function getPublicStorySitemapEntries() {
  "use cache";
  cacheLife("hours");
  cacheTag("stories");

  return prisma.storyPost.findMany({
    where: publicStoryFilter(new Date()),
    orderBy: [{ publishedAt: "desc" }, { id: "desc" }],
    select: { slug: true, publishedAt: true, updatedAt: true },
  });
}

export async function getPublicStoryBySlug(
  slug: string,
): Promise<PublicStory | null> {
  "use cache";
  cacheLife("seconds");
  cacheTag("stories", `story:${slug}`);

  return prisma.storyPost.findFirst({
    where: {
      slug,
      ...publicStoryFilter(new Date()),
    },
    select: {
      title: true,
      slug: true,
      excerpt: true,
      body: true,
      type: true,
      category: true,
      tags: true,
      imagePath: true,
      imageAlt: true,
      seoTitle: true,
      seoDescription: true,
      publishedAt: true,
    },
  });
}
