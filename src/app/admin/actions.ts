"use server";

import { compare } from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  clearAdminSession,
  createAdminSession,
  requireContentEditor,
  requireInquiryManager,
  requireAdmin,
} from "@/lib/admin-session";
import type { FormState } from "@/lib/form-state";
import { prisma } from "@/lib/prisma";

const credentialsSchema = z.object({
  email: z
    .string()
    .trim()
    .email()
    .max(254)
    .transform((email) => email.toLowerCase()),
  password: z.string().min(1).max(200),
});

const siteContentSchema = z.object({
  heroEyebrow: z.string().trim().min(2).max(120),
  heroTitle: z.string().trim().min(2).max(180),
  heroTitleAccent: z.string().trim().min(2).max(180),
  heroDescription: z.string().trim().min(10).max(500),
});

const inquiryStatusSchema = z.object({
  id: z.string().min(1).max(64),
  status: z.enum(["NEW", "IN_PROGRESS", "RESOLVED"]),
});

export async function loginAdmin(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const credentials = credentialsSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!credentials.success) {
    return { error: "Email or password is incorrect." };
  }

  let admin: {
    id: string;
    passwordHash: string;
    isActive: boolean;
    sessionVersion: number;
  } | null;
  try {
    admin = await prisma.adminUser.findUnique({
      where: { email: credentials.data.email },
      select: {
        id: true,
        passwordHash: true,
        isActive: true,
        sessionVersion: true,
      },
    });
  } catch (error) {
    console.error(
      "Admin sign-in lookup failed.",
      error instanceof Error ? error.message : "Unknown error",
    );
    return {
      error: "Sign-in is temporarily unavailable. Please try again later.",
    };
  }

  if (!admin || !admin.isActive) {
    return { error: "Email or password is incorrect." };
  }

  let passwordMatches: boolean;
  try {
    passwordMatches = await compare(
      credentials.data.password,
      admin.passwordHash,
    );
  } catch (error) {
    console.error(
      "Admin password verification failed.",
      error instanceof Error ? error.message : "Unknown error",
    );
    return {
      error: "Sign-in is temporarily unavailable. Please try again later.",
    };
  }
  if (!passwordMatches) {
    return { error: "Email or password is incorrect." };
  }

  try {
    await prisma.$transaction([
      prisma.adminUser.update({
        where: { id: admin.id },
        data: { lastLoginAt: new Date() },
      }),
      prisma.adminAuditLog.create({
        data: {
          actorId: admin.id,
          action: "auth.login",
          entity: "admin",
          entityId: admin.id,
        },
      }),
    ]);
    await createAdminSession(admin.id, admin.sessionVersion);
  } catch (error) {
    console.error(
      "Admin sign-in could not be completed.",
      error instanceof Error ? error.message : "Unknown error",
    );
    return {
      error: "Sign-in is temporarily unavailable. Please try again later.",
    };
  }
  redirect("/admin");
}

export async function logoutAdmin() {
  await requireAdmin();
  await clearAdminSession();
  redirect("/admin/login");
}

export async function saveSiteContent(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const admin = await requireContentEditor();

  const content = siteContentSchema.safeParse({
    heroEyebrow: formData.get("heroEyebrow"),
    heroTitle: formData.get("heroTitle"),
    heroTitleAccent: formData.get("heroTitleAccent"),
    heroDescription: formData.get("heroDescription"),
  });

  if (!content.success) {
    return { error: "Please review the content fields and try again." };
  }

  await prisma.$transaction([
    prisma.siteContent.upsert({
      where: { id: "homepage" },
      create: { id: "homepage", ...content.data },
      update: content.data,
    }),
    prisma.adminAuditLog.create({
      data: {
        actorId: admin.id,
        action: "content.update",
        entity: "homepage",
        entityId: "homepage",
      },
    }),
  ]);

  revalidatePath("/");
  revalidatePath("/admin");
  return { success: "Homepage content saved." };
}

export async function updateInquiryStatus(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const admin = await requireInquiryManager();

  const update = inquiryStatusSchema.safeParse({
    id: formData.get("id"),
    status: formData.get("status"),
  });
  if (!update.success) {
    return { error: "Invalid inquiry status update." };
  }

  try {
    await prisma.$transaction([
      prisma.inquiry.update({
        where: { id: update.data.id },
        data: { status: update.data.status },
      }),
      prisma.adminAuditLog.create({
        data: {
          actorId: admin.id,
          action: "inquiry.status.update",
          entity: "inquiry",
          entityId: update.data.id,
          metadata: { status: update.data.status },
        },
      }),
    ]);
  } catch (error) {
    console.error(
      "Inquiry status could not be updated.",
      error instanceof Error ? error.message : "Unknown error",
    );
    return { error: "We couldn't update this inquiry. Please try again." };
  }

  revalidatePath("/admin");
  return { success: "Inquiry status updated." };
}
