"use server";

import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { requireContentEditor } from "@/lib/admin-session";
import {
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

const pageSlugSchema = z.string().min(1).max(120);

export async function saveCmsPage(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const admin = await requireContentEditor();
  const slug = pageSlugSchema.safeParse(formData.get("slug"));
  const rawContent = formData.get("content");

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

      await prisma.$transaction([
        prisma.cmsDocument.upsert({
          where: { key: "homepage:content" },
          create: {
            key: "homepage:content",
            content: toHomeCmsJson(content.data),
            updatedById: admin.id,
          },
          update: {
            content: toHomeCmsJson(content.data),
            updatedById: admin.id,
          },
        }),
        prisma.siteContent.upsert({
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
        }),
        prisma.adminAuditLog.create({
          data: {
            actorId: admin.id,
            action: "content.homepage.update",
            entity: "homepage",
            entityId: "homepage",
          },
        }),
      ]);
      updateTag("homepage:content");
      revalidatePath("/");
      return { success: "Homepage content published." };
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

    await prisma.$transaction([
      prisma.cmsDocument.upsert({
        where: { key: `page:${slug.data}` },
        create: {
          key: `page:${slug.data}`,
          content: toCmsJson(content.data),
          updatedById: admin.id,
        },
        update: {
          content: toCmsJson(content.data),
          updatedById: admin.id,
        },
      }),
      prisma.adminAuditLog.create({
        data: {
          actorId: admin.id,
          action: "content.page.update",
          entity: "site-page",
          entityId: slug.data,
        },
      }),
    ]);
  } catch (error) {
    console.error(
      `CMS page "${slug.data}" could not be saved.`,
      error instanceof Error ? error.message : "Unknown error",
    );
    return { error: "We couldn't save this page. Please try again." };
  }

  updateTag(`site-page:${slug.data}`);
  return { success: `Saved ${sitePages[slug.data].eyebrow}.` };
}
