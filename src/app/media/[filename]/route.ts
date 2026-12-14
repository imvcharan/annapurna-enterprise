import { getSupabaseMediaPublicUrl } from "@/lib/supabase-media";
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

  const asset = await prisma.mediaAsset.findFirst({
    where: { filename, deletingAt: null },
    select: { filename: true },
  });
  if (!asset) {
    return new Response("Not found", { status: 404 });
  }

  let publicUrl: string;
  try {
    publicUrl = getSupabaseMediaPublicUrl(asset.filename);
  } catch (error) {
    console.error(
      "Media storage is not configured.",
      error instanceof Error ? error.message : "Unknown error",
    );
    return new Response("Media storage unavailable", { status: 503 });
  }
  return new Response(null, {
    status: 307,
    headers: {
      Location: publicUrl,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
