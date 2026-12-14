"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireContentEditor } from "@/lib/admin-session";
import type { FormState } from "@/lib/form-state";
import { getSupabaseMediaBucket } from "@/lib/supabase-media";
import { prisma } from "@/lib/prisma";

const mediaIdSchema = z.string().trim().min(1).max(64);
const mediaFilenamePattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$/i;
const mediaNameSchema = z.object({
  id: mediaIdSchema,
  name: z.string().trim().min(1).max(120),
});

function containsMediaReference(
  value: Prisma.JsonValue | null | undefined,
  path: string,
): boolean {
  if (value === path) {
    return true;
  }
  if (Array.isArray(value)) {
    return value.some((entry) => containsMediaReference(entry, path));
  }
  if (value && typeof value === "object") {
    return Object.values(value).some((entry) =>
      containsMediaReference(entry, path),
    );
  }
  return false;
}

export async function deleteMediaAsset(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const admin = await requireContentEditor();
  const parsedId = mediaIdSchema.safeParse(formData.get("id"));
  if (!parsedId.success) {
    return { error: "Choose a valid media asset to delete." };
  }

  let mediaBucket: ReturnType<typeof getSupabaseMediaBucket>;
  try {
    mediaBucket = getSupabaseMediaBucket();
  } catch (error) {
    console.error(
      "Media storage is not configured for deletion.",
      error instanceof Error ? error.message : "Unknown error",
    );
    return { error: "Media storage is unavailable; the image was not deleted." };
  }

  let objectRemoved = false;
  try {
    const deletedAsset = await prisma.$transaction(
      async (transaction) => {
        const asset = await transaction.mediaAsset.findUnique({
          where: { id: parsedId.data },
          select: { filename: true, originalName: true },
        });
        if (!asset) {
          return { error: "This image was already deleted. Refresh the page." };
        }

        const path = `/media/${asset.filename}`;
        const [story, partner, revision, documents] = await Promise.all([
          transaction.storyPost.findFirst({
            where: {
              OR: [{ imagePath: path }, { body: { contains: path } }],
            },
            select: { id: true },
          }),
          transaction.partner.findFirst({
            where: { logoPath: path },
            select: { id: true },
          }),
          transaction.storyRevision.findFirst({
            where: {
              OR: [
                { snapshot: { path: ["imagePath"], equals: path } },
                { snapshot: { path: ["body"], string_contains: path } },
              ],
            },
            select: { id: true },
          }),
          transaction.cmsDocument.findMany({
            select: { content: true, draftContent: true },
          }),
        ]);
        if (
          story ||
          partner ||
          revision ||
          documents.some(
            (document) =>
              containsMediaReference(document.content, path) ||
              containsMediaReference(document.draftContent, path),
          )
        ) {
          return {
            error:
              "This image is used by a page, story cover or body, partner, saved draft, or story revision. Replace those references before deleting it.",
          };
        }

        if (!mediaFilenamePattern.test(asset.filename)) {
          console.error("Stored media filename is invalid.");
          return {
            error: "The image path is invalid. The library entry was not removed.",
          };
        }

        try {
          const { error: removeError } = await mediaBucket.remove([asset.filename]);
          if (removeError) {
            console.error(
              "Media object could not be removed from Supabase Storage.",
              removeError,
            );
            return {
              error:
                "The image could not be deleted from storage. It remains in the library so you can retry.",
            };
          }
          objectRemoved = true;
        } catch (error) {
          console.error(
            "Media object could not be removed from Supabase Storage.",
            error instanceof Error ? error.message : "Unknown error",
          );
          return {
            error:
              "The image could not be deleted from storage. It remains in the library so you can retry.",
          };
        }

        await transaction.mediaAsset.delete({ where: { id: parsedId.data } });
        await transaction.adminAuditLog.create({
          data: {
            actorId: admin.id,
            action: "media.delete",
            entity: "media",
            entityId: parsedId.data,
            metadata: { filename: asset.filename, originalName: asset.originalName },
          },
        });
        return asset;
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );

    if ("error" in deletedAsset) {
      return { error: deletedAsset.error };
    }
    revalidatePath("/admin");
    return {
      success: `${deletedAsset.originalName} was deleted.`,
      deletedId: parsedId.data,
    };
  } catch (error) {
    console.error(
      "Media asset could not be deleted.",
      error instanceof Error ? error.message : "Unknown error",
    );
    return {
      error: objectRemoved
        ? "The image was removed from storage, but its library record could not be removed. Retry to finish deleting it."
        : "We couldn't delete this image. Please try again.",
    };
  }
}

export async function updateMediaAsset(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const admin = await requireContentEditor();
  const parsed = mediaNameSchema.safeParse({
    id: formData.get("id"),
    name: formData.get("name"),
  });
  if (!parsed.success) {
    return { error: "Enter a valid image name." };
  }

  try {
    await prisma.$transaction(async (transaction) => {
      const current = await transaction.mediaAsset.findUnique({
        where: { id: parsed.data.id },
        select: { originalName: true },
      });
      if (!current) {
        throw new Error("MEDIA_ASSET_NOT_FOUND");
      }
      const updated = await transaction.mediaAsset.update({
        where: { id: parsed.data.id },
        data: { originalName: parsed.data.name },
        select: { id: true, originalName: true },
      });
      await transaction.adminAuditLog.create({
        data: {
          actorId: admin.id,
          action: "media.update",
          entity: "media",
          entityId: updated.id,
          metadata: {
            from: current.originalName,
            originalName: updated.originalName,
          },
        },
      });
    });
  } catch (error) {
    if (error instanceof Error && error.message === "MEDIA_ASSET_NOT_FOUND") {
      return { error: "This image no longer exists. Refresh the page." };
    }
    console.error(
      "Media asset name could not be updated.",
      error instanceof Error ? error.message : "Unknown error",
    );
    return { error: "We couldn't update this image. Please try again." };
  }

  revalidatePath("/admin");
  return {
    success: "Image name updated.",
    savedId: parsed.data.id,
    savedName: parsed.data.name,
  };
}
