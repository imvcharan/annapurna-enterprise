"use server";

import { revalidatePath, updateTag } from "next/cache";
import { Prisma, StoryStatus, StoryType } from "@prisma/client";
import { z } from "zod";
import { requireContentEditor } from "@/lib/admin-session";
import type { FormState } from "@/lib/form-state";
import { prisma } from "@/lib/prisma";
import { ensureMediaAssetsNotDeleting } from "@/lib/media-usage";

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
  categoryId: z.string().trim().max(40),
  tagIds: z.array(z.string().trim().min(1).max(40)).max(10),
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

const storySnapshotSchema = z.object({
  title: z.string().min(3).max(180),
  slug: z.string().min(1).max(120),
  excerpt: z.string().max(500),
  body: z.string().max(50_000),
  type: z.nativeEnum(StoryType),
  categoryId: z.string().nullable(),
  tagIds: z.array(z.string()),
  imagePath: z.string().nullable(),
  imageAlt: z.string().nullable(),
  seoTitle: z.string().nullable(),
  seoDescription: z.string().nullable(),
  status: z.nativeEnum(StoryStatus),
  publishedAt: z.string().nullable(),
});

type StorySnapshot = z.infer<typeof storySnapshotSchema>;

const storyWithTags = {
  tags: { select: { tagId: true } },
};

function snapshotStory(
  story: {
    title: string;
    slug: string;
    excerpt: string;
    body: string;
    type: StoryType;
    categoryId: string | null;
    tags: { tagId: string }[];
    imagePath: string | null;
    imageAlt: string | null;
    seoTitle: string | null;
    seoDescription: string | null;
    status: StoryStatus;
    publishedAt: Date | null;
  },
): StorySnapshot {
  return {
    title: story.title,
    slug: story.slug,
    excerpt: story.excerpt,
    body: story.body,
    type: story.type,
    categoryId: story.categoryId,
    tagIds: story.tags.map((item) => item.tagId),
    imagePath: story.imagePath,
    imageAlt: story.imageAlt,
    seoTitle: story.seoTitle,
    seoDescription: story.seoDescription,
    status: story.status,
    publishedAt: story.publishedAt?.toISOString() ?? null,
  };
}

function snapshotData(snapshot: StorySnapshot): Prisma.InputJsonValue {
  return JSON.parse(JSON.stringify(snapshot)) as Prisma.InputJsonValue;
}

async function saveStoryRevision(
  transaction: Prisma.TransactionClient,
  story: Parameters<typeof snapshotStory>[0] & { id: string },
  actorId: string,
) {
  const snapshot = snapshotStory(story);
  await transaction.storyRevision.create({
    data: {
      storyId: story.id,
      slug: story.slug,
      snapshot: snapshotData(snapshot),
      actorId,
    },
  });
}

function storyRelationData(tagIds: string[]) {
  return {
    deleteMany: {},
    create: tagIds.map((tagId) => ({
      tag: { connect: { id: tagId } },
    })),
  };
}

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
    categoryId: formString(formData, "categoryId"),
    tagIds: formData.getAll("tagIds").filter(
      (value): value is string => typeof value === "string",
    ),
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
  const tagIds = Array.from(new Set(story.tagIds));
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
    if (!story.imagePath) {
      return {
        error:
          "Add a featured image before publishing or scheduling this story.",
      };
    }
    if (story.status === "PUBLISHED" && !publishedAt) {
      return { error: "Set a publish date before publishing this story." };
    }
  }

  try {
    const data = {
      title: story.title,
      slug: story.slug,
      excerpt: story.excerpt,
      body: story.body,
      type: story.type,
      categoryId: story.categoryId || null,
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
      await ensureMediaAssetsNotDeleting(transaction, story.imagePath, story.body);
      const previous = story.id
        ? await transaction.storyPost.findUnique({
            where: { id: story.id },
            include: storyWithTags,
          })
        : null;
      if (story.id && !previous) {
        throw new Error("STORY_NOT_FOUND");
      }

      if (story.categoryId) {
        const category = await transaction.storyCategory.findUnique({
          where: { id: story.categoryId },
          select: { id: true },
        });
        if (!category) {
          throw new Error("STORY_CATEGORY_NOT_FOUND");
        }
      }
      if (tagIds.length > 0) {
        const tagCount = await transaction.storyTag.count({
          where: { id: { in: tagIds } },
        });
        if (tagCount !== tagIds.length) {
          throw new Error("STORY_TAG_NOT_FOUND");
        }
      }

      const reservedRedirect = await transaction.storyRedirect.findUnique({
        where: { fromSlug: story.slug },
        select: { toSlug: true },
      });
      if (reservedRedirect && story.slug !== previous?.slug) {
        throw new Error("STORY_SLUG_RESERVED");
      }

      if (previous) {
        await saveStoryRevision(transaction, previous, admin.id);
      }

      const post = story.id
        ? await transaction.storyPost.update({
            where: { id: story.id },
            data: {
              ...data,
              tags: storyRelationData(tagIds),
            },
            select: { id: true, slug: true, status: true },
          })
        : await transaction.storyPost.create({
            data: {
              ...data,
              ...(tagIds.length > 0
                ? {
                    tags: {
                      create: tagIds.map((tagId) => ({
                        tag: { connect: { id: tagId } },
                      })),
                    },
                  }
                : {}),
            },
            select: { id: true, slug: true, status: true },
          });

      const oldRedirects = previous
        ? await transaction.storyRedirect.findMany({
            where: { toSlug: previous.slug },
            select: { fromSlug: true },
          })
        : [];
      if (previous && previous.slug !== post.slug) {
        await transaction.storyRedirect.updateMany({
          where: { toSlug: previous.slug },
          data: { toSlug: post.slug },
        });
        await transaction.storyRedirect.upsert({
          where: { fromSlug: previous.slug },
          create: {
            fromSlug: previous.slug,
            toSlug: post.slug,
            actorId: admin.id,
          },
          update: { toSlug: post.slug, actorId: admin.id },
        });
      }

      await transaction.adminAuditLog.create({
        data: {
          actorId: admin.id,
          action: story.id ? "story.update" : "story.create",
          entity: "story-post",
          entityId: post.id,
          metadata: {
            title: story.title,
            slug: post.slug,
            status: post.status,
            changedSlug: Boolean(previous && previous.slug !== post.slug),
          },
        },
      });
      return {
        ...post,
        previousSlug: previous?.slug ?? null,
        redirectedSlugs: previous
          ? oldRedirects.map((redirect) => redirect.fromSlug)
          : [],
      };
    });

    updateTag("stories");
    updateTag(`story:${saved.slug}`);
    if (saved.previousSlug) {
      updateTag(`story:${saved.previousSlug}`);
      revalidatePath(`/stories/${saved.previousSlug}`);
    }
    for (const oldSlug of saved.redirectedSlugs) {
      updateTag(`story:${oldSlug}`);
      revalidatePath(`/stories/${oldSlug}`);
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
    if (error instanceof Error && error.message === "MEDIA_ASSET_DELETING") {
      return {
        error: "An image in this story is being deleted. Choose another image and retry.",
      };
    }
    if (error instanceof Error && error.message === "STORY_NOT_FOUND") {
      return { error: "This story no longer exists. Refresh and try again." };
    }
    if (error instanceof Error && error.message === "STORY_CATEGORY_NOT_FOUND") {
      return { error: "Choose an existing category or clear the category." };
    }
    if (error instanceof Error && error.message === "STORY_TAG_NOT_FOUND") {
      return { error: "One or more selected topics no longer exist. Refresh and try again." };
    }
    if (error instanceof Error && error.message === "STORY_SLUG_RESERVED") {
      return { error: "That URL was used by this story before. Choose a different URL." };
    }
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

export async function deleteStory(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const admin = await requireContentEditor();
  const id = z.string().trim().min(1).max(40).safeParse(formData.get("id"));
  if (!id.success) {
    return { error: "Choose a valid story to delete." };
  }

  try {
    const deleted = await prisma.$transaction(async (transaction) => {
      const story = await transaction.storyPost.findUnique({
        where: { id: id.data },
        include: storyWithTags,
      });
      if (!story) {
        return null;
      }
      await saveStoryRevision(transaction, story, admin.id);
      await transaction.storyPost.delete({ where: { id: story.id } });
      await transaction.storyRedirect.deleteMany({
        where: {
          OR: [{ fromSlug: story.slug }, { toSlug: story.slug }],
        },
      });
      await transaction.adminAuditLog.create({
        data: {
          actorId: admin.id,
          action: "story.delete",
          entity: "story-post",
          entityId: story.id,
          metadata: {
            title: story.title,
            slug: story.slug,
            status: story.status,
          },
        },
      });
      return { slug: story.slug };
    });

    if (!deleted) {
      return { error: "This story was already removed. Refresh the list." };
    }
    updateTag("stories");
    updateTag(`story:${deleted.slug}`);
    revalidatePath("/stories");
    revalidatePath(`/stories/${deleted.slug}`);
    revalidatePath("/admin");
    return { success: "Story permanently deleted and recorded in activity." };
  } catch (error) {
    console.error(
      "Story could not be deleted.",
      error instanceof Error ? error.message : "Unknown error",
    );
    return { error: "We couldn't delete this story. Please try again." };
  }
}

export async function restoreStoryRevision(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const admin = await requireContentEditor();
  const parsed = z.object({
    id: z.string().trim().min(1).max(40),
    revisionId: z.string().trim().min(1).max(40),
  }).safeParse({
    id: formData.get("id"),
    revisionId: formData.get("revisionId"),
  });
  if (!parsed.success) {
    return { error: "Choose a valid story revision to restore." };
  }

  try {
    const restored = await prisma.$transaction(async (transaction) => {
      const [story, revision] = await Promise.all([
        transaction.storyPost.findUnique({
          where: { id: parsed.data.id },
          include: storyWithTags,
        }),
        transaction.storyRevision.findUnique({
          where: { id: parsed.data.revisionId },
          select: { storyId: true, snapshot: true },
        }),
      ]);
      if (!story || !revision || revision.storyId !== story.id) {
        return null;
      }
      const snapshot = storySnapshotSchema.safeParse(revision.snapshot);
      if (!snapshot.success) {
        throw new Error("STORY_REVISION_INVALID");
      }
      await ensureMediaAssetsNotDeleting(
        transaction,
        snapshot.data.imagePath,
        snapshot.data.body,
      );
      let restoredCategoryId = snapshot.data.categoryId;
      let missingCategory = false;
      if (snapshot.data.categoryId) {
        const category = await transaction.storyCategory.findUnique({
          where: { id: snapshot.data.categoryId },
          select: { id: true },
        });
        if (!category) {
          restoredCategoryId = null;
          missingCategory = true;
        }
      }
      const availableTags = snapshot.data.tagIds.length
        ? await transaction.storyTag.findMany({
          where: { id: { in: snapshot.data.tagIds } },
          select: { id: true },
        })
        : [];
      const availableTagIds = availableTags.map((tag) => tag.id);
      const skippedTagCount =
        new Set(snapshot.data.tagIds).size - availableTagIds.length;
      const reservedRedirect = await transaction.storyRedirect.findUnique({
        where: { fromSlug: snapshot.data.slug },
        select: { toSlug: true },
      });
      if (reservedRedirect && snapshot.data.slug !== story.slug) {
        throw new Error("STORY_SLUG_RESERVED");
      }

      await saveStoryRevision(transaction, story, admin.id);
      const updated = await transaction.storyPost.update({
        where: { id: story.id },
        data: {
          title: snapshot.data.title,
          slug: snapshot.data.slug,
          excerpt: snapshot.data.excerpt,
          body: snapshot.data.body,
          type: snapshot.data.type,
          categoryId: restoredCategoryId,
          imagePath: snapshot.data.imagePath,
          imageAlt: snapshot.data.imageAlt,
          seoTitle: snapshot.data.seoTitle,
          seoDescription: snapshot.data.seoDescription,
          status: snapshot.data.status,
          publishedAt: snapshot.data.publishedAt
            ? new Date(snapshot.data.publishedAt)
            : null,
          tags: storyRelationData(availableTagIds),
        },
        select: { id: true, slug: true, status: true, title: true },
      });
      if (story.slug !== updated.slug) {
        await transaction.storyRedirect.updateMany({
          where: { toSlug: story.slug },
          data: { toSlug: updated.slug },
        });
        await transaction.storyRedirect.upsert({
          where: { fromSlug: story.slug },
          create: { fromSlug: story.slug, toSlug: updated.slug, actorId: admin.id },
          update: { toSlug: updated.slug, actorId: admin.id },
        });
      }
      await transaction.adminAuditLog.create({
        data: {
          actorId: admin.id,
          action: "story.revision.restore",
          entity: "story-post",
          entityId: story.id,
          metadata: {
            title: updated.title,
            slug: updated.slug,
            revisionId: parsed.data.revisionId,
          },
        },
      });
      return {
        ...updated,
        previousSlug: story.slug,
        missingCategory,
        skippedTagCount,
      };
    });

    if (!restored) {
      return { error: "That story or revision is no longer available." };
    }
    updateTag("stories");
    updateTag(`story:${restored.slug}`);
    updateTag(`story:${restored.previousSlug}`);
    revalidatePath("/stories");
    revalidatePath(`/stories/${restored.slug}`);
    revalidatePath(`/stories/${restored.previousSlug}`);
    revalidatePath("/admin");
    const skippedTaxonomy = [
      restored.missingCategory ? "the deleted category" : "",
      restored.skippedTagCount > 0
        ? `${restored.skippedTagCount} deleted topic${restored.skippedTagCount === 1 ? "" : "s"}`
        : "",
    ].filter(Boolean);
    return {
      success: skippedTaxonomy.length
        ? `Story revision restored. Skipped ${skippedTaxonomy.join(" and ")}.`
        : "Story revision restored.",
      savedId: restored.id,
      savedSlug: restored.slug,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message === "MEDIA_ASSET_DELETING") {
      return {
        error: "An image in this revision is being deleted. Retry after deletion finishes.",
      };
    }
    if (message === "STORY_REVISION_INVALID") {
      return { error: "That revision is invalid and cannot be restored." };
    }
    if (message === "STORY_SLUG_RESERVED") {
      return { error: "That URL has since been assigned to another story." };
    }
    console.error(
      "Story revision could not be restored.",
      error instanceof Error ? error.message : "Unknown error",
    );
    return { error: "We couldn't restore this revision. Please try again." };
  }
}
