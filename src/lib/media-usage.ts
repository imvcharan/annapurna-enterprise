import type { Prisma } from "@prisma/client";

const managedMediaPathPattern =
  /\/media\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(?:jpg|png|webp))/gi;

function collectManagedMediaFilenames(value: unknown, filenames: Set<string>) {
  if (typeof value === "string") {
    for (const match of value.matchAll(managedMediaPathPattern)) {
      filenames.add(match[1]);
    }
    return;
  }
  if (Array.isArray(value)) {
    for (const item of value) {
      collectManagedMediaFilenames(item, filenames);
    }
    return;
  }
  if (value && typeof value === "object") {
    for (const item of Object.values(value)) {
      collectManagedMediaFilenames(item, filenames);
    }
  }
}

export async function ensureMediaAssetsNotDeleting(
  transaction: Prisma.TransactionClient,
  ...values: unknown[]
) {
  const filenames = new Set<string>();
  for (const value of values) {
    collectManagedMediaFilenames(value, filenames);
  }
  if (filenames.size === 0) {
    return;
  }

  const deletingAsset = await transaction.mediaAsset.findFirst({
    where: {
      filename: { in: Array.from(filenames) },
      deletingAt: { not: null },
    },
    select: { filename: true },
  });
  if (deletingAsset) {
    throw new Error("MEDIA_ASSET_DELETING");
  }
}
