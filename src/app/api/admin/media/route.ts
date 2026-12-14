import { randomUUID } from "node:crypto";
import { extname, posix } from "node:path";
import { z } from "zod";
import { getAdminUser } from "@/lib/admin-session";
import { getSupabaseMediaBucket } from "@/lib/supabase-media";
import { prisma } from "@/lib/prisma";

const mediaQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(100_000).default(1),
  search: z.string().trim().max(100).default(""),
});
const mediaPageSize = 50;

const maximumUploadBytes = 8 * 1024 * 1024;
const allowedTypes = new Map([
  ["image/jpeg", { extension: "jpg", signature: "jpeg" }],
  ["image/png", { extension: "png", signature: "png" }],
  ["image/webp", { extension: "webp", signature: "webp" }],
]);

function matchesImageSignature(bytes: Uint8Array, signature: string) {
  if (signature === "jpeg") {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (signature === "png") {
    return (
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  }
  return (
    String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
    String.fromCharCode(...bytes.slice(8, 12)) === "WEBP"
  );
}

export async function GET(request: Request) {
  const admin = await getAdminUser();
  if (!admin) {
    return Response.json({ error: "Sign in to browse media." }, { status: 401 });
  }

  const url = new URL(request.url);
  const parsed = mediaQuerySchema.safeParse({
    page: url.searchParams.get("page") ?? "1",
    search: url.searchParams.get("search") ?? "",
  });
  if (!parsed.success) {
    return Response.json({ error: "The media search is invalid." }, { status: 400 });
  }

  const search = parsed.data.search;
  const where = {
    contentType: { startsWith: "image/" },
    deletingAt: null,
    ...(search
      ? {
          OR: [
            { originalName: { contains: search, mode: "insensitive" as const } },
            { filename: { contains: search, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };
  const [total, assets] = await Promise.all([
    prisma.mediaAsset.count({ where }),
    prisma.mediaAsset.findMany({
      where,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip: (parsed.data.page - 1) * mediaPageSize,
      take: mediaPageSize,
      select: {
        filename: true,
        originalName: true,
        contentType: true,
      },
    }),
  ]);
  const pageCount = Math.max(1, Math.ceil(total / mediaPageSize));
  return Response.json(
    { assets, total, page: parsed.data.page, pageCount },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}

export async function POST(request: Request) {
  const admin = await getAdminUser();
  if (!admin) {
    return Response.json({ error: "Sign in to upload media." }, { status: 401 });
  }

  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > maximumUploadBytes + 1024 * 1024) {
    return Response.json(
      { error: "Images must be 8 MB or smaller." },
      { status: 413 },
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return Response.json({ error: "The upload request is invalid." }, { status: 400 });
  }

  const candidate = formData.get("file");
  if (!(candidate instanceof File)) {
    return Response.json({ error: "Choose an image to upload." }, { status: 400 });
  }
  if (candidate.size < 1 || candidate.size > maximumUploadBytes) {
    return Response.json(
      { error: "Images must be between 1 byte and 8 MB." },
      { status: 413 },
    );
  }

  const type = allowedTypes.get(candidate.type);
  if (!type) {
    return Response.json(
      { error: "Upload a JPG, PNG, or WebP image." },
      { status: 415 },
    );
  }

  const bytes = new Uint8Array(await candidate.arrayBuffer());
  if (!matchesImageSignature(bytes, type.signature)) {
    return Response.json(
      { error: "The file contents do not match its image type." },
      { status: 415 },
    );
  }

  const filename = `${randomUUID()}.${type.extension}`;
  let mediaBucket: ReturnType<typeof getSupabaseMediaBucket>;
  try {
    mediaBucket = getSupabaseMediaBucket();
  } catch (error) {
    console.error(
      "Media storage is not configured.",
      error instanceof Error ? error.message : "Unknown error",
    );
    return Response.json(
      { error: "Supabase media storage is not configured on this server." },
      { status: 503 },
    );
  }

  try {
    const { error: uploadError } = await mediaBucket.upload(filename, candidate, {
      cacheControl: "31536000",
      contentType: candidate.type,
      upsert: false,
    });
    if (uploadError) {
      console.error(
        "Uploaded media could not be written to Supabase Storage.",
        uploadError,
      );
      return Response.json(
        {
          error:
            "The image could not be stored. Check the Supabase Storage configuration and retry.",
        },
        { status: 502 },
      );
    }
  } catch (error) {
    console.error(
      "Uploaded media could not be sent to Supabase Storage.",
      error instanceof Error ? error.message : "Unknown error",
    );
    return Response.json(
      {
        error:
          "The image could not be stored. Check the Supabase connection and retry.",
      },
      { status: 502 },
    );
  }

  const originalName = posix
    .basename(candidate.name.replace(/\\/g, "/"))
    .replace(/[^\w.-]/g, "_")
    .slice(0, 120);
  try {
    const asset = await prisma.$transaction(async (transaction) => {
      const created = await transaction.mediaAsset.create({
        data: {
          filename,
          originalName: originalName || `image.${extname(filename).slice(1)}`,
          contentType: candidate.type,
          sizeBytes: bytes.byteLength,
          uploadedById: admin.id,
        },
        select: {
          id: true,
          filename: true,
          originalName: true,
          contentType: true,
          sizeBytes: true,
          createdAt: true,
        },
      });
      await transaction.adminAuditLog.create({
        data: {
          actorId: admin.id,
          action: "media.upload",
          entity: "media",
          entityId: created.id,
          metadata: {
            originalName: created.originalName,
            contentType: created.contentType,
            sizeBytes: created.sizeBytes,
          },
        },
      });
      return created;
    });
    return Response.json({
      ...asset,
      url: `/media/${asset.filename}`,
      createdAt: asset.createdAt.toISOString(),
    });
  } catch (error) {
    try {
      const { error: cleanupError } = await mediaBucket.remove([filename]);
      if (cleanupError) {
        console.error(
          "An unregistered Supabase media object could not be removed after upload failure.",
          cleanupError,
        );
      }
    } catch (cleanupError) {
      console.error(
        "An unregistered Supabase media object could not be removed after upload failure.",
        cleanupError instanceof Error
          ? cleanupError.message
          : "Unknown error",
      );
    }
    console.error(
      "Uploaded media could not be registered.",
      error instanceof Error ? error.message : "Unknown error",
    );
    return Response.json(
      { error: "The image was not added to the media library. Please retry." },
      { status: 500 },
    );
  }
}
