"use server";

import { revalidatePath, updateTag } from "next/cache";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { requireContentEditor } from "@/lib/admin-session";
import type { FormState } from "@/lib/form-state";
import { prisma } from "@/lib/prisma";
import { ensureMediaAssetsNotDeleting } from "@/lib/media-usage";

const partnerSchema = z.object({
  id: z.string().trim().max(40).optional(),
  name: z.string().trim().min(2).max(160),
  logoPath: z
    .string()
    .trim()
    .min(1)
    .max(500)
    .refine((value) => value.startsWith("/") && !value.startsWith("//"), {
      message: "Choose a site-local image path.",
    }),
  websiteUrl: z
    .string()
    .trim()
    .max(500)
    .transform((value) => (value ? value : null))
    .refine(
      (value) =>
        value === null ||
        /^https?:\/\/[^\s]+$/i.test(value),
      { message: "Website links must start with http:// or https://." },
    ),
  sortOrder: z.coerce.number().int().min(1).max(1000),
});

function formString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export async function savePartner(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const admin = await requireContentEditor();
  const parsed = partnerSchema.safeParse({
    id: formString(formData, "id") || undefined,
    name: formString(formData, "name"),
    logoPath: formString(formData, "logoPath"),
    websiteUrl: formString(formData, "websiteUrl"),
    sortOrder: formString(formData, "sortOrder"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the partner fields." };
  }

  const { id, ...parsedFields } = parsed.data;
  const fields = {
    ...parsedFields,
    sortOrder: parsedFields.sortOrder - 1,
  };
  const isVisible = formData.get("isVisible") === "on";

  try {
    const saved = await prisma.$transaction(async (transaction) => {
      await ensureMediaAssetsNotDeleting(transaction, fields.logoPath);
      const currentOrder = await transaction.partner.findMany({
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }, { id: "asc" }],
        select: { id: true, sortOrder: true },
      });
      const highestSortOrder = currentOrder.reduce(
        (highest, current) => Math.max(highest, current.sortOrder),
        -1,
      );
      const lowestSortOrder = currentOrder.reduce(
        (lowest, current) => Math.min(lowest, current.sortOrder),
        0,
      );
      const temporarySortOrder = highestSortOrder + 1;
      const partner = id
        ? await transaction.partner.update({
            where: { id },
            data: { ...fields, sortOrder: temporarySortOrder, isVisible },
            select: { id: true },
          })
        : await transaction.partner.create({
            data: {
              ...fields,
              sortOrder: temporarySortOrder,
              isVisible,
            },
            select: { id: true },
          });

      const orderedIds = currentOrder
        .filter((current) => current.id !== partner.id)
        .map((current) => current.id);
      orderedIds.splice(
        Math.min(fields.sortOrder, orderedIds.length),
        0,
        partner.id,
      );

      for (const [index, partnerId] of orderedIds.entries()) {
        await transaction.partner.update({
          where: { id: partnerId },
          data: { sortOrder: lowestSortOrder - index - 1 },
        });
      }
      for (const [sortOrder, partnerId] of orderedIds.entries()) {
        await transaction.partner.update({
          where: { id: partnerId },
          data: { sortOrder },
        });
      }

      await transaction.adminAuditLog.create({
        data: {
          actorId: admin.id,
          action: id ? "partner.update" : "partner.create",
          entity: "partner",
          entityId: partner.id,
          metadata: { name: parsedFields.name },
        },
      });
      return partner;
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });

    updateTag("partners");
    revalidatePath("/");
    revalidatePath("/admin");
    return {
      success: id ? "Partner details saved." : "Partner added.",
      savedId: saved.id,
    };
  } catch (error) {
    if (error instanceof Error && error.message === "MEDIA_ASSET_DELETING") {
      return {
        error: "This partner logo is being deleted. Choose another image and retry.",
      };
    }
    console.error(
      "Partner could not be saved.",
      error instanceof Error ? error.message : "Unknown error",
    );
    return { error: "We couldn't save this partner. Please try again." };
  }
}

export async function deletePartner(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const admin = await requireContentEditor();
  const id = formString(formData, "id").trim();
  if (!id || id.length > 40) {
    return { error: "Choose a valid partner to remove." };
  }

  try {
    await prisma.$transaction([
      prisma.partner.delete({ where: { id } }),
      prisma.adminAuditLog.create({
        data: {
          actorId: admin.id,
          action: "partner.delete",
          entity: "partner",
          entityId: id,
        },
      }),
    ]);
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return { error: "This partner was already removed. Refresh the page." };
    }
    console.error(
      "Partner could not be removed.",
      error instanceof Error ? error.message : "Unknown error",
    );
    return { error: "We couldn't remove this partner. Please try again." };
  }

  updateTag("partners");
  revalidatePath("/");
  revalidatePath("/admin");
  return { success: "Partner removed." };
}
