import "server-only";
import { Prisma } from "@prisma/client";
import { cacheLife, cacheTag } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { sitePages, type SitePage } from "@/lib/site-pages";

const safeHref = z.string().trim().min(1).max(500).refine(
  (value) =>
    (value.startsWith("/") && !value.startsWith("//")) ||
    /^(https?:\/\/|mailto:|tel:)/i.test(value),
  "Links must be relative paths or use http, https, mailto, or tel.",
);

const localAssetPath = z.string().trim().min(1).max(500).refine(
  (value) => value.startsWith("/") && !value.startsWith("//"),
  "Images and videos must use a site-local path.",
);

const cardSchema = z.object({
  title: z.string().trim().min(1).max(180),
  description: z.string().trim().max(1200),
  image: localAssetPath.optional(),
  video: localAssetPath.optional(),
  alt: z.string().trim().max(300).optional(),
  label: z.string().trim().max(120).optional(),
  number: z.string().trim().max(20).optional(),
  id: z.string().trim().max(120).optional(),
  href: safeHref.optional(),
  linkLabel: z.string().trim().max(120).optional(),
  quoteHref: safeHref.optional(),
  bullets: z.array(z.string().trim().min(1).max(300)).max(12).optional(),
}).strict();

const cardsSectionSchema = z.object({
  type: z.literal("cards"),
  eyebrow: z.string().trim().max(160),
  title: z.string().trim().min(1).max(180),
  intro: z.string().trim().max(1000).optional(),
  cards: z.array(cardSchema).max(40),
  columns: z.union([z.literal(2), z.literal(3), z.literal(4)]).optional(),
  cardLayout: z.literal("image-overlay").optional(),
  tone: z.enum(["light", "dark", "sage"]).optional(),
}).strict();

const pageSectionSchema = z.discriminatedUnion("type", [
  cardsSectionSchema,
  z.object({
    type: z.literal("stats"),
    eyebrow: z.string().trim().max(160).optional(),
    title: z.string().trim().max(180).optional(),
    items: z.array(z.object({
      value: z.string().trim().min(1).max(80),
      label: z.string().trim().min(1).max(120),
      detail: z.string().trim().max(300).optional(),
    }).strict()).max(20),
  }).strict(),
  z.object({
    type: z.literal("steps"),
    eyebrow: z.string().trim().max(160),
    title: z.string().trim().min(1).max(180),
    intro: z.string().trim().max(1000).optional(),
    items: z.array(z.object({
      number: z.string().trim().min(1).max(20),
      title: z.string().trim().min(1).max(180),
      description: z.string().trim().max(1000),
    }).strict()).max(20),
  }).strict(),
  z.object({
    type: z.literal("story"),
    eyebrow: z.string().trim().max(160),
    title: z.string().trim().min(1).max(180),
    paragraphs: z.array(z.string().trim().max(2000)).max(20),
    image: localAssetPath,
    alt: z.string().trim().max(300),
    video: localAssetPath.optional(),
    bullets: z.array(z.string().trim().min(1).max(300)).max(20).optional(),
    reverse: z.boolean().optional(),
  }).strict(),
  z.object({
    type: z.literal("partners"),
    eyebrow: z.string().trim().max(160),
    title: z.string().trim().min(1).max(180),
    intro: z.string().trim().max(1000),
  }).strict(),
  z.object({
    type: z.literal("article"),
    date: z.string().trim().max(80).optional(),
    paragraphs: z.array(z.string().trim().max(2000)).max(30),
    sections: z.array(z.object({
      title: z.string().trim().min(1).max(180),
      paragraphs: z.array(z.string().trim().max(2000)).max(20).optional(),
      bullets: z.array(z.string().trim().min(1).max(300)).max(20).optional(),
    }).strict()).max(30),
  }).strict(),
  z.object({ type: z.literal("contact") }).strict(),
  z.object({
    type: z.literal("cta"),
    eyebrow: z.string().trim().max(160),
    title: z.string().trim().min(1).max(180),
    description: z.string().trim().max(1000),
    action: z.string().trim().min(1).max(120),
    href: safeHref,
  }).strict(),
]);

export const sitePageSchema = z.object({
  heroVariant: z.literal("centered").optional(),
  title: z.string().trim().min(1).max(180),
  accent: z.string().trim().max(180),
  eyebrow: z.string().trim().min(1).max(160),
  description: z.string().trim().min(1).max(1000),
  image: localAssetPath,
  imageAlt: z.string().trim().max(300),
  imageLabel: z.string().trim().max(160),
  primaryAction: z.object({
    label: z.string().trim().min(1).max(120),
    href: safeHref,
  }).strict(),
  secondaryAction: z.object({
    label: z.string().trim().min(1).max(120),
    href: safeHref,
  }).strict().optional(),
  sections: z.array(pageSectionSchema).max(40),
  seo: z.object({
    title: z.string().trim().max(180).optional(),
    description: z.string().trim().max(320).optional(),
    noIndex: z.boolean().optional(),
  }).strict().optional(),
}).strict();

const existingPageSlugs = new Set(Object.keys(sitePages));

function isCmsTableUnavailable(error: unknown) {
  return (
    error instanceof Prisma.PrismaClientInitializationError ||
    (error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2021")
  );
}

async function getCachedSitePage(slug: string): Promise<SitePage | undefined> {
  "use cache";
  cacheLife("hours");
  cacheTag("site-pages", `site-page:${slug}`);

  const fallback = sitePages[slug];
  if (!fallback) {
    return undefined;
  }

  try {
    const document = await prisma.cmsDocument.findUnique({
      where: { key: `page:${slug}` },
      select: { content: true },
    });

    if (!document) {
      return fallback;
    }

    const content = sitePageSchema.safeParse(document.content);
    if (!content.success) {
      console.error(
        `CMS page "${slug}" failed validation; the built-in page is being served.`,
        content.error.issues,
      );
      return fallback;
    }

    return content.data;
  } catch (error) {
    if (!isCmsTableUnavailable(error)) {
      throw error;
    }

    console.error(
      `CMS page "${slug}" could not be loaded; the built-in page is being served.`,
      error instanceof Error ? error.message : "Unknown error",
    );
    return fallback;
  }
}

export async function getCmsSitePage(slug: string[]): Promise<SitePage | undefined> {
  const pageSlug = slug.join("/");
  if (!existingPageSlugs.has(pageSlug)) {
    return undefined;
  }
  return getCachedSitePage(pageSlug);
}

export async function getSitePagesForAdmin() {
  const slugs = Object.keys(sitePages);
  const documents = await prisma.cmsDocument.findMany({
    where: { key: { in: slugs.map((slug) => `page:${slug}`) } },
    select: {
      key: true,
      content: true,
      draftContent: true,
      updatedAt: true,
      revisions: {
        orderBy: { createdAt: "desc" },
        take: 10,
        select: { id: true, createdAt: true },
      },
    },
  });
  const documentsByKey = new Map(
    documents.map((document) => [document.key, document]),
  );

  return Object.entries(sitePages).map(([slug, fallback]) => {
    const document = documentsByKey.get(`page:${slug}`);
    const parsed = document
      ? sitePageSchema.safeParse(document.content)
      : undefined;
    const parsedDraft =
      document?.draftContent == null
        ? undefined
        : sitePageSchema.safeParse(document.draftContent);

    return {
      slug,
      eyebrow: fallback.eyebrow,
      content: parsed?.success ? parsed.data : fallback,
      draftContent: parsedDraft?.success ? parsedDraft.data : null,
      updatedAt: document && parsed?.success ? document.updatedAt : null,
      isCustomized: Boolean(parsed?.success),
      revisions: document?.revisions ?? [],
    };
  });
}

export function isExistingSitePage(slug: string) {
  return existingPageSlugs.has(slug);
}

export function toCmsJson(value: SitePage): Prisma.InputJsonValue {
  return JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;
}
