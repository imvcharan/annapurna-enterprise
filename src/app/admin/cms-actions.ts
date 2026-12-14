"use server";

import { revalidatePath, updateTag } from "next/cache";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { requireContentEditor } from "@/lib/admin-session";
import {
  defaultHomeCmsContent,
  getHomeCmsContentForAdmin,
  homeCmsSchema,
  toHomeCmsJson,
} from "@/lib/home-cms";
import {
  isExistingSitePage,
  sitePageSchema,
  toCmsJson,
} from "@/lib/site-cms";
import type { FormState } from "@/lib/form-state";
import { prisma } from "@/lib/prisma";
import { sitePages } from "@/lib/site-pages";
import { defaultSiteContent } from "@/lib/site-content";
import { ensureMediaAssetsNotDeleting } from "@/lib/media-usage";

const pageSlugSchema = z.string().min(1).max(120);

async function saveCmsDocument({
  key,
  liveContent,
  nextContent,
  actorId,
  publish,
  action,
  entity,
  entityId,
  afterSave,
}: {
  key: string;
  liveContent: Prisma.InputJsonValue;
  nextContent: Prisma.InputJsonValue;
  actorId: string;
  publish: boolean;
  action: string;
  entity: string;
  entityId: string;
  afterSave?: (transaction: Prisma.TransactionClient) => Promise<void>;
}) {
  await prisma.$transaction(async (transaction) => {
    await ensureMediaAssetsNotDeleting(transaction, nextContent);
    const existing = await transaction.cmsDocument.findUnique({
      where: { key },
      select: { content: true },
    });
    if (!existing) {
      await transaction.cmsDocument.create({
        data: { key, content: liveContent, updatedById: actorId },
      });
    }

    if (publish) {
      await transaction.cmsRevision.create({
        data: {
          documentKey: key,
          content: existing?.content ?? liveContent,
          actorId,
        },
      });
    }

    await transaction.cmsDocument.update({
      where: { key },
      data: {
        ...(publish
          ? { content: nextContent, draftContent: Prisma.DbNull }
          : { draftContent: nextContent }),
        updatedById: actorId,
      },
    });
    await afterSave?.(transaction);

    await transaction.adminAuditLog.create({
      data: {
        actorId,
        action,
        entity,
        entityId,
      },
    });
  });
}

function revalidateCmsPage(slug: string) {
  if (slug === "homepage") {
    updateTag("homepage:content");
    revalidatePath("/");
  } else {
    updateTag(`site-page:${slug}`);
    revalidatePath(`/${slug}`);
  }
  revalidatePath("/admin");
  revalidatePath(`/admin/page-preview/${slug}`);
}

export async function saveCmsPage(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const admin = await requireContentEditor();
  const slug = pageSlugSchema.safeParse(formData.get("slug"));
  const rawContent = formData.get("content");
  const publish = formData.get("intent") === "publish";

  if (!slug.success) {
    return { error: "Choose an existing page to edit." };
  }
  if (typeof rawContent !== "string" || rawContent.length > 500_000) {
    return { error: "The page content is too large to save." };
  }

  let decoded: unknown;
  try {
    decoded = JSON.parse(rawContent);
  } catch {
    return { error: "The page content is not valid JSON." };
  }

  try {
    if (slug.data === "homepage") {
      const content = homeCmsSchema.safeParse(decoded);
      if (!content.success) {
        return {
          error:
            "Some homepage fields are invalid. Check required text, links, images, and list items.",
        };
      }

      const current = await getHomeCmsContentForAdmin();
      await saveCmsDocument({
        key: "homepage:content",
        liveContent: toHomeCmsJson(current.content),
        nextContent: toHomeCmsJson(content.data),
        actorId: admin.id,
        publish,
        action: publish ? "content.homepage.publish" : "content.homepage.draft",
        entity: "homepage",
        entityId: "homepage",
        afterSave: publish
          ? (transaction) =>
              transaction.siteContent.upsert({
                where: { id: "homepage" },
                create: {
                  id: "homepage",
                  heroEyebrow: content.data.hero.eyebrow,
                  heroTitle: content.data.hero.title,
                  heroTitleAccent: content.data.hero.accent,
                  heroDescription: content.data.hero.description,
                },
                update: {
                  heroEyebrow: content.data.hero.eyebrow,
                  heroTitle: content.data.hero.title,
                  heroTitleAccent: content.data.hero.accent,
                  heroDescription: content.data.hero.description,
                },
              }).then(() => undefined)
          : undefined,
      });
      revalidateCmsPage("homepage");
      return {
        success: publish ? "Homepage changes published." : "Homepage draft saved.",
        savedMode: publish ? "published" : "draft",
      };
    }

    if (!isExistingSitePage(slug.data)) {
      return { error: "Choose an existing page to edit." };
    }

    const content = sitePageSchema.safeParse(decoded);
    if (!content.success) {
      return {
        error:
          "Some fields are invalid. Check that links, images, section types, and required fields are valid.",
      };
    }

    await saveCmsDocument({
      key: `page:${slug.data}`,
      liveContent: toCmsJson(sitePages[slug.data]),
      nextContent: toCmsJson(content.data),
      actorId: admin.id,
      publish,
      action: publish ? "content.page.publish" : "content.page.draft",
      entity: "site-page",
      entityId: slug.data,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "MEDIA_ASSET_DELETING") {
      return {
        error: "An image in this page is being deleted. Choose another image and retry.",
      };
    }
    console.error(
      `CMS page "${slug.data}" could not be saved.`,
      error instanceof Error ? error.message : "Unknown error",
    );
    return { error: "We couldn't save this page. Please try again." };
  }

  revalidateCmsPage(slug.data);
  return {
    success: publish
      ? `Published ${sitePages[slug.data].eyebrow}.`
      : `Draft saved for ${sitePages[slug.data].eyebrow}.`,
    savedMode: publish ? "published" : "draft",
  };
}

export async function restoreCmsRevision(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const admin = await requireContentEditor();
  const revisionId = z.string().trim().min(1).max(40).safeParse(
    formData.get("revisionId"),
  );
  const slug = pageSlugSchema.safeParse(formData.get("slug"));
  if (!revisionId.success || !slug.success) {
    return { error: "Choose a valid page revision to restore." };
  }

  const isHomepage = slug.data === "homepage";
  if (!isHomepage && !isExistingSitePage(slug.data)) {
    return { error: "Choose an existing page to restore." };
  }
  const documentKey = isHomepage ? "homepage:content" : `page:${slug.data}`;

  try {
    const revision = await prisma.cmsRevision.findUnique({
      where: { id: revisionId.data },
      select: { documentKey: true, content: true },
    });
    if (!revision || revision.documentKey !== documentKey) {
      return { error: "That revision is unavailable for this page." };
    }

    const parsed = isHomepage
      ? homeCmsSchema.safeParse(revision.content)
      : sitePageSchema.safeParse(revision.content);
    if (!parsed.success) {
      return { error: "That revision is invalid and cannot be restored." };
    }

    const restoredContent = isHomepage
      ? toHomeCmsJson(parsed.data as z.infer<typeof homeCmsSchema>)
      : toCmsJson(parsed.data as z.infer<typeof sitePageSchema>);
    const restoredHomepage = isHomepage
      ? homeCmsSchema.parse(parsed.data)
      : null;
    const restored = await prisma.$transaction(
      async (transaction) => {
        await ensureMediaAssetsNotDeleting(transaction, restoredContent);
        const currentDocument = await transaction.cmsDocument.findUnique({
          where: { key: documentKey },
          select: { content: true },
        });
        if (!currentDocument) {
          return false;
        }

        await transaction.cmsRevision.create({
          data: {
            documentKey,
            content:
              currentDocument.content === null
                ? Prisma.JsonNull
                : currentDocument.content,
            actorId: admin.id,
          },
        });
        await transaction.cmsDocument.update({
          where: { key: documentKey },
          data: {
            content: restoredContent,
            draftContent: Prisma.DbNull,
            updatedById: admin.id,
          },
        });
        if (restoredHomepage) {
          await transaction.siteContent.upsert({
            where: { id: "homepage" },
            create: {
              id: "homepage",
              heroEyebrow: restoredHomepage.hero.eyebrow,
              heroTitle: restoredHomepage.hero.title,
              heroTitleAccent: restoredHomepage.hero.accent,
              heroDescription: restoredHomepage.hero.description,
            },
            update: {
              heroEyebrow: restoredHomepage.hero.eyebrow,
              heroTitle: restoredHomepage.hero.title,
              heroTitleAccent: restoredHomepage.hero.accent,
              heroDescription: restoredHomepage.hero.description,
            },
          });
        }
        await transaction.adminAuditLog.create({
          data: {
            actorId: admin.id,
            action: isHomepage ? "content.homepage.restore" : "content.page.restore",
            entity: isHomepage ? "homepage" : "site-page",
            entityId: slug.data,
            metadata: { revisionId: revisionId.data },
          },
        });
        return true;
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
    if (!restored) {
      return { error: "This page has no published version to restore." };
    }

    revalidateCmsPage(slug.data);
    return { success: "Previous published version restored." };
  } catch (error) {
    if (error instanceof Error && error.message === "MEDIA_ASSET_DELETING") {
      return {
        error: "An image in this revision is being deleted. Retry after deletion finishes.",
      };
    }
    console.error(
      "CMS revision could not be restored.",
      error instanceof Error ? error.message : "Unknown error",
    );
    return { error: "We couldn't restore this version. Please try again." };
  }
}

export async function resetCmsPage(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const admin = await requireContentEditor();
  const slug = pageSlugSchema.safeParse(formData.get("slug"));
  if (!slug.success) {
    return { error: "Choose an existing page to reset." };
  }

  const isHomepage = slug.data === "homepage";
  if (!isHomepage && !isExistingSitePage(slug.data)) {
    return { error: "Choose an existing page to reset." };
  }
  const documentKey = isHomepage ? "homepage:content" : `page:${slug.data}`;
  const defaultContent = isHomepage
    ? toHomeCmsJson(defaultHomeCmsContent)
    : toCmsJson(sitePages[slug.data]);
  const currentHomepage = isHomepage
    ? await getHomeCmsContentForAdmin()
    : null;
  const legacyDefaults = isHomepage ? defaultSiteContent : null;

  try {
    await prisma.$transaction(
      async (transaction) => {
        await ensureMediaAssetsNotDeleting(transaction, defaultContent);
        const document = await transaction.cmsDocument.findUnique({
          where: { key: documentKey },
          select: { content: true },
        });
        const currentContent =
          document?.content ??
          (currentHomepage
            ? toHomeCmsJson(currentHomepage.content)
            : defaultContent);

        if (document) {
          await transaction.cmsRevision.create({
            data: {
              documentKey,
              content: currentContent,
              actorId: admin.id,
            },
          });
        } else {
          await transaction.cmsDocument.create({
            data: {
              key: documentKey,
              content: currentContent,
              updatedById: admin.id,
            },
          });
          await transaction.cmsRevision.create({
            data: {
              documentKey,
              content: currentContent,
              actorId: admin.id,
            },
          });
        }

        await transaction.cmsDocument.update({
          where: { key: documentKey },
          data: {
            content: defaultContent,
            draftContent: Prisma.DbNull,
            updatedById: admin.id,
          },
        });
        if (legacyDefaults) {
          await transaction.siteContent.upsert({
            where: { id: "homepage" },
            create: { id: "homepage", ...legacyDefaults },
            update: legacyDefaults,
          });
        }
        await transaction.adminAuditLog.create({
          data: {
            actorId: admin.id,
            action: "content.page.reset",
            entity: isHomepage ? "homepage" : "site-page",
            entityId: slug.data,
          },
        });
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
  } catch (error) {
    if (error instanceof Error && error.message === "MEDIA_ASSET_DELETING") {
      return {
        error: "An image in the default page content is being deleted. Retry after deletion finishes.",
      };
    }
    console.error(
      `CMS page "${slug.data}" could not be reset.`,
      error instanceof Error ? error.message : "Unknown error",
    );
    return { error: "We couldn't reset this page. Please try again." };
  }

  revalidateCmsPage(slug.data);
  return { success: "Page reset to its built-in content." };
}
