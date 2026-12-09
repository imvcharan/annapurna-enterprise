"use server";

import { revalidatePath, updateTag } from "next/cache";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { requireContentEditor } from "@/lib/admin-session";
import type { FormState } from "@/lib/form-state";
import { prisma } from "@/lib/prisma";

const slugSchema = z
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
    message: "Use letters, numbers, and hyphens for the topic URL.",
  });

const taxonomySchema = z.object({
  id: z.string().trim().max(40).optional(),
  name: z.string().trim().min(2).max(80),
  slug: slugSchema,
});

function formString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

async function saveTaxonomy(
  kind: "category" | "tag",
  formData: FormData,
  actorId: string,
): Promise<FormState> {
  const parsed = taxonomySchema.safeParse({
    id: formString(formData, "id") || undefined,
    name: formString(formData, "name").replace(/\s+/g, " "),
    slug: formString(formData, "slug"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the topic fields." };
  }

  const entity = kind === "category" ? "story-category" : "story-tag";
  const action = kind === "category" ? "taxonomy.category" : "taxonomy.tag";
  const { id, ...fields } = parsed.data;

  try {
    const savedId = await prisma.$transaction(async (transaction) => {
      const current = id
        ? kind === "category"
          ? await transaction.storyCategory.findUnique({
              where: { id },
              select: { id: true, slug: true },
            })
          : await transaction.storyTag.findUnique({
              where: { id },
              select: { id: true, slug: true },
            })
        : null;
      if (id && !current) {
        throw new Error("TAXONOMY_NOT_FOUND");
      }

      const sameName = kind === "category"
        ? await transaction.storyCategory.findFirst({
            where: {
              name: { equals: fields.name, mode: "insensitive" },
              ...(id ? { NOT: { id } } : {}),
            },
            select: { id: true },
          })
        : await transaction.storyTag.findFirst({
            where: {
              name: { equals: fields.name, mode: "insensitive" },
              ...(id ? { NOT: { id } } : {}),
            },
            select: { id: true },
          });
      if (sameName) {
        throw new Error("TAXONOMY_NAME_EXISTS");
      }

      let saved: { id: string };
      const savedFields = { ...fields, slug: current?.slug ?? fields.slug };
      if (kind === "category") {
        if (id) {
          saved = await transaction.storyCategory.update({
            where: { id },
            data: savedFields,
            select: { id: true },
          });
        } else {
          const maximum = await transaction.storyCategory.aggregate({
            _max: { sortOrder: true },
          });
          saved = await transaction.storyCategory.create({
            data: {
              ...savedFields,
              sortOrder: (maximum._max.sortOrder ?? -1) + 1,
            },
            select: { id: true },
          });
        }
      } else {
        saved = id
          ? await transaction.storyTag.update({
              where: { id },
              data: savedFields,
              select: { id: true },
            })
          : await transaction.storyTag.create({
              data: savedFields,
              select: { id: true },
            });
      }
      await transaction.adminAuditLog.create({
        data: {
          actorId,
          action: `${action}.${id ? "update" : "create"}`,
          entity,
          entityId: saved.id,
          metadata: { name: fields.name, slug: savedFields.slug },
        },
      });
      return saved.id;
    });

    updateTag("stories");
    revalidatePath("/stories");
    revalidatePath("/admin");
    return {
      success: `${kind === "category" ? "Category" : "Topic"} ${id ? "updated" : "created"}.`,
      savedId,
    };
  } catch (error) {
    if (error instanceof Error && error.message === "TAXONOMY_NOT_FOUND") {
      return { error: "That category or topic no longer exists. Refresh and retry." };
    }
    if (error instanceof Error && error.message === "TAXONOMY_NAME_EXISTS") {
      return { error: "That name is already in use, ignoring capitalization." };
    }
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return { error: "That topic URL is already in use. Choose another slug." };
    }
    console.error(
      `${kind} could not be saved.`,
      error instanceof Error ? error.message : "Unknown error",
    );
    return { error: "We couldn't save this topic. Please try again." };
  }
}

export async function saveStoryCategory(
  _previousState: FormState,
  formData: FormData,
) {
  const admin = await requireContentEditor();
  return saveTaxonomy("category", formData, admin.id);
}

export async function saveStoryTag(
  _previousState: FormState,
  formData: FormData,
) {
  const admin = await requireContentEditor();
  return saveTaxonomy("tag", formData, admin.id);
}

async function deleteTaxonomy(
  kind: "category" | "tag",
  formData: FormData,
  actorId: string,
): Promise<FormState> {
  const id = z.string().trim().min(1).max(40).safeParse(formData.get("id"));
  if (!id.success) {
    return { error: "Choose a valid category or topic." };
  }

  try {
    await prisma.$transaction(async (transaction) => {
      const taxonomy = kind === "category"
        ? await transaction.storyCategory.findUnique({
            where: { id: id.data },
            select: {
              id: true,
              name: true,
              slug: true,
              _count: { select: { stories: true } },
            },
          })
        : await transaction.storyTag.findUnique({
            where: { id: id.data },
            select: {
              id: true,
              name: true,
              slug: true,
              _count: { select: { stories: true } },
            },
          });
      if (!taxonomy) {
        throw new Error("TAXONOMY_NOT_FOUND");
      }
      if (kind === "category" && taxonomy._count.stories > 0) {
        throw new Error("CATEGORY_IN_USE");
      }
      if (kind === "category") {
        await transaction.storyCategory.delete({ where: { id: id.data } });
      } else {
        await transaction.storyTag.delete({ where: { id: id.data } });
      }
      await transaction.adminAuditLog.create({
        data: {
          actorId,
          action: `taxonomy.${kind}.delete`,
          entity: `story-${kind}`,
          entityId: id.data,
          metadata: { name: taxonomy.name, slug: taxonomy.slug },
        },
      });
    });
  } catch (error) {
    if (error instanceof Error && error.message === "TAXONOMY_NOT_FOUND") {
      return { error: "That category or topic was already removed." };
    }
    if (error instanceof Error && error.message === "CATEGORY_IN_USE") {
      return {
        error: "Move its stories to another category before deleting it.",
      };
    }
    console.error(
      `${kind} could not be deleted.`,
      error instanceof Error ? error.message : "Unknown error",
    );
    return { error: "We couldn't delete this topic. Please try again." };
  }

  updateTag("stories");
  revalidatePath("/stories");
  revalidatePath("/admin");
  return {
    success: `${kind === "category" ? "Category" : "Topic"} permanently deleted.`,
  };
}

export async function deleteStoryCategory(
  _previousState: FormState,
  formData: FormData,
) {
  const admin = await requireContentEditor();
  return deleteTaxonomy("category", formData, admin.id);
}

export async function deleteStoryTag(
  _previousState: FormState,
  formData: FormData,
) {
  const admin = await requireContentEditor();
  return deleteTaxonomy("tag", formData, admin.id);
}
