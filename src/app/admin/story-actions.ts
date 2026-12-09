"use server";

import { revalidatePath, updateTag } from "next/cache";
import { Prisma, StoryStatus, StoryType } from "@prisma/client";
import { z } from "zod";
import { requireContentEditor } from "@/lib/admin-session";
import type { FormState } from "@/lib/form-state";
import { prisma } from "@/lib/prisma";

const storySchema = z.object({
  id: z.string().trim().max(40).optional(),
  title: z.string().trim().min(3).max(180),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(120)
    .transform((value) =>
      value
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, ""),
    )
    .refine((value) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value), {
      message: "Use letters, numbers, and hyphens for the URL.",
    }),
  excerpt: z.string().trim().max(500),
  body: z.string().trim().max(50_000),
  type: z.nativeEnum(StoryType),
  category: z.string().trim().max(80),
  tags: z.string().trim().max(500),
  imagePath: z
    .string()
    .trim()
    .max(500)
    .transform((value) => (value ? value : null))
    .refine((value) => value === null || (value.startsWith("/") && !value.startsWith("//"))),
  imageAlt: z.string().trim().max(300),
  seoTitle: z.string().trim().max(180),
  seoDescription: z.string().trim().max(320),
  status: z.nativeEnum(StoryStatus),
  publishedAt: z.string().trim().max(40),
});

function formString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function parsePublishedAt(value: string) {
  if (!value) {
    return null;
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

export async function saveStory(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const admin = await requireContentEditor();
  const parsed = storySchema.safeParse({
    id: formString(formData, "id") || undefined,
    title: formString(formData, "title"),
    slug: formString(formData, "slug"),
    excerpt: formString(formData, "excerpt"),
    body: formString(formData, "body"),
    type: formString(formData, "type"),
    category: formString(formData, "category"),
    tags: formString(formData, "tags"),
    imagePath: formString(formData, "imagePath"),
    imageAlt: formString(formData, "imageAlt"),
    seoTitle: formString(formData, "seoTitle"),
    seoDescription: formString(formData, "seoDescription"),
    status: formString(formData, "status"),
    publishedAt: formString(formData, "publishedAt"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the story fields." };
  }

  const story = parsed.data;
  const publishedAt = parsePublishedAt(story.publishedAt);
  if (publishedAt === undefined) {
    return { error: "Choose a valid publish date and time." };
  }
  if (
    story.status === "SCHEDULED" &&
    (!publishedAt || publishedAt.getTime() <= Date.now())
  ) {
    return { error: "Choose a future date and time for scheduled publishing." };
  }
  if (story.status === "PUBLISHED" && publishedAt && publishedAt.getTime() > Date.now()) {
    return { error: "A published story cannot have a future publish date." };
  }
  if (
    story.status === "PUBLISHED" ||
    story.status === "SCHEDULED"
  ) {
    if (!story.excerpt || !story.body) {
      return { error: "Add an excerpt and story content before publishing." };
    }
    if (story.status === "PUBLISHED" && !publishedAt) {
      return { error: "Set a publish date before publishing this story." };
    }
  }

  const tagsByKey = new Map<string, string>();
  for (const tag of story.tags.split(",")) {
    const normalized = tag.trim().replace(/\s+/g, " ");
    if (normalized) {
      tagsByKey.set(normalized.toLocaleLowerCase(), normalized);
    }
  }
  const tags = Array.from(tagsByKey.values());
  if (tags.length > 10 || tags.some((tag) => tag.length > 50)) {
    return { error: "Use up to 10 tags, each no longer than 50 characters." };
  }

  try {
    const previous = story.id
      ? await prisma.storyPost.findUnique({
          where: { id: story.id },
          select: { slug: true },
        })
      : null;
    if (story.id && !previous) {
      return { error: "This story no longer exists. Refresh and try again." };
    }

    const data = {
      title: story.title,
      slug: story.slug,
      excerpt: story.excerpt,
      body: story.body,
      type: story.type,
      category: story.category.replace(/\s+/g, " ").trim() || null,
      tags,
      imagePath: story.imagePath,
      imageAlt: story.imageAlt || null,
      seoTitle: story.seoTitle || null,
      seoDescription: story.seoDescription || null,
      status: story.status,
      publishedAt:
        story.status === "DRAFT"
          ? null
          : story.status === "PUBLISHED"
            ? publishedAt ?? new Date()
            : publishedAt,
    };

    const saved = await prisma.$transaction(async (transaction) => {
      const post = story.id
        ? await transaction.storyPost.update({
            where: { id: story.id },
            data,
            select: { id: true, slug: true, status: true },
          })
        : await transaction.storyPost.create({
            data,
            select: { id: true, slug: true, status: true },
          });
      await transaction.adminAuditLog.create({
        data: {
          actorId: admin.id,
          action: story.id ? "story.update" : "story.create",
          entity: "story-post",
          entityId: post.id,
          metadata: { slug: post.slug, status: post.status },
        },
      });
      return post;
    });

    updateTag("stories");
    updateTag(`story:${saved.slug}`);
    if (previous?.slug && previous.slug !== saved.slug) {
      updateTag(`story:${previous.slug}`);
      revalidatePath(`/stories/${previous.slug}`);
    }
    revalidatePath("/stories");
    revalidatePath(`/stories/${saved.slug}`);
    revalidatePath("/admin");

    const message =
      saved.status === "DRAFT"
        ? "Draft saved."
        : saved.status === "SCHEDULED"
          ? "Story scheduled."
          : saved.status === "ARCHIVED"
            ? "Story archived."
            : "Story published.";
    return { success: message, savedId: saved.id, savedSlug: saved.slug };
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return { error: "That story URL is already in use. Choose another slug." };
    }
    console.error(
      "Story could not be saved.",
      error instanceof Error ? error.message : "Unknown error",
    );
    return { error: "We couldn't save this story. Please try again." };
  }
}
