import { readFile } from "node:fs/promises";
import { resolve, sep } from "node:path";
import { getMediaStorageDirectory } from "@/lib/media-storage";
import { prisma } from "@/lib/prisma";

const filenamePattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$/i;

type MediaRouteContext = {
  params: Promise<{ filename: string }>;
};

export async function GET(_request: Request, { params }: MediaRouteContext) {
  const { filename } = await params;
  if (!filenamePattern.test(filename)) {
    return new Response("Not found", { status: 404 });
  }

  const asset = await prisma.mediaAsset.findUnique({
    where: { filename },
    select: { filename: true, contentType: true },
  });
  if (!asset) {
    return new Response("Not found", { status: 404 });
  }

  let directory: string;
  try {
    directory = getMediaStorageDirectory();
  } catch (error) {
    console.error(
      "Media storage is not configured.",
      error instanceof Error ? error.message : "Unknown error",
    );
    return new Response("Media storage unavailable", { status: 503 });
  }
  const filePath = resolve(directory, asset.filename);
  if (!filePath.startsWith(`${directory}${sep}`)) {
    return new Response("Not found", { status: 404 });
  }

  let file: Buffer;
  try {
    file = await readFile(filePath);
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "ENOENT"
    ) {
      return new Response("Not found", { status: 404 });
    }
    console.error(
      "A media asset could not be read.",
      error instanceof Error ? error.message : "Unknown error",
    );
    return new Response("Media unavailable", { status: 500 });
  }

  return new Response(new Uint8Array(file), {
    headers: {
      "Content-Type": asset.contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
