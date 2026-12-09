import "server-only";
import { Prisma } from "@prisma/client";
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
  category: StoryCategoryOption | null;
  tags: StoryTagOption[];
  imagePath: string | null;
  imageAlt: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  status: StoryStatus;
  publishedAt: Date | null;
  updatedAt: Date;
  revisions: { id: string; createdAt: Date }[];
};

export type StoryCategoryOption = {
  id: string;
  name: string;
  slug: string;
};

export type StoryTagOption = {
  id: string;
  name: string;
  slug: string;
};

export type PublicStory = {
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  type: StoryType;
  category: Pick<StoryCategoryOption, "name" | "slug"> | null;
  tags: Pick<StoryTagOption, "name" | "slug">[];
  imagePath: string | null;
  imageAlt: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  publishedAt: Date | null;
};

const publicStoryFilter = (now: Date): Prisma.StoryPostWhereInput => ({
  OR: [
    { status: "PUBLISHED" as const, publishedAt: { lte: now } },
    { status: "SCHEDULED" as const, publishedAt: { lte: now } },
  ],
});

const publicStoryPageSize = 12;

export async function getPublicStories(
  page: number,
  searchTerm: string,
  categorySlug: string,
  tagSlug: string,
) {
  "use cache";
  cacheLife("seconds");
  cacheTag("stories");

  const search = searchTerm.trim().slice(0, 100);
  const category = categorySlug.trim().slice(0, 120);
  const tag = tagSlug.trim().slice(0, 120);
  const visibility = publicStoryFilter(new Date());
  const filters: Prisma.StoryPostWhereInput[] = [visibility];
  if (search) {
    filters.push({
      OR: [
        { title: { contains: search, mode: "insensitive" as const } },
        { excerpt: { contains: search, mode: "insensitive" as const } },
        {
          category: {
            is: { name: { contains: search, mode: "insensitive" as const } },
          },
        },
        {
          tags: {
            some: {
              tag: { name: { contains: search, mode: "insensitive" as const } },
            },
          },
        },
      ],
    });
  }
  if (category) {
    filters.push({ category: { is: { slug: category } } });
  }
  if (tag) {
    filters.push({ tags: { some: { tag: { is: { slug: tag } } } } });
  }
  const where: Prisma.StoryPostWhereInput = { AND: filters };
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
      category: { select: { name: true, slug: true } },
      tags: {
        orderBy: { tag: { name: "asc" } },
        select: { tag: { select: { name: true, slug: true } } },
      },
      imagePath: true,
      imageAlt: true,
      publishedAt: true,
      updatedAt: true,
    },
  });

  return {
    stories: stories.map((story) => ({
      ...story,
      tags: story.tags.map(({ tag }) => tag),
    })),
    total,
    page: currentPage,
    totalPages,
    search,
    category,
    tag,
  };
}

export async function getPublicStoryTaxonomy() {
  "use cache";
  cacheLife("seconds");
  cacheTag("stories");

  const now = new Date();
  const visible = publicStoryFilter(now);
  const [categories, tags] = await Promise.all([
    prisma.storyCategory.findMany({
      where: { stories: { some: visible } },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { name: true, slug: true },
    }),
    prisma.storyTag.findMany({
      where: { stories: { some: { storyPost: visible } } },
      orderBy: { name: "asc" },
      select: { name: true, slug: true },
    }),
  ]);
  return { categories, tags };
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
  }).then((story) =>
    story
      ? {
          ...story,
          tags: story.tags.map(({ tag }) => tag),
        }
      : null,
  );
}

export async function getPublicStoryRedirect(slug: string) {
  "use cache";
  cacheLife("seconds");
  cacheTag("stories", `story:${slug}`);
  return prisma.storyRedirect.findUnique({
    where: { fromSlug: slug },
    select: { toSlug: true },
  });
}
