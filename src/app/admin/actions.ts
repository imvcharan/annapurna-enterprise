"use server";

import { createHash } from "node:crypto";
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

const loginWindowMilliseconds = 15 * 60 * 1000;
const loginFailureLimit = 5;

function loginAttemptKey(email: string) {
  return createHash("sha256").update(email).digest("hex");
}

async function recordFailedLogin(key: string) {
  const now = new Date();
  const windowStart = new Date(now.getTime() - loginWindowMilliseconds);
  const result = await prisma.$transaction(async (transaction) => {
    await transaction.adminLoginAttempt.updateMany({
      where: { key, windowStartedAt: { lt: windowStart } },
      data: {
        attempts: 0,
        windowStartedAt: now,
        lockedUntil: null,
      },
    });
    const attempt = await transaction.adminLoginAttempt.upsert({
      where: { key },
      create: { key, attempts: 1, windowStartedAt: now },
      update: { attempts: { increment: 1 }, updatedAt: now },
      select: { attempts: true },
    });
    if (attempt.attempts >= loginFailureLimit) {
      await transaction.adminLoginAttempt.update({
        where: { key },
        data: { lockedUntil: new Date(now.getTime() + loginWindowMilliseconds) },
      });
    }
  });
  return result;
}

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
  const attemptKey = loginAttemptKey(credentials.data.email);

  try {
    const attempt = await prisma.adminLoginAttempt.findUnique({
      where: { key: attemptKey },
      select: { lockedUntil: true },
    });
    if (attempt?.lockedUntil && attempt.lockedUntil > new Date()) {
      return { error: "Email or password is incorrect. Try again later." };
    }
  } catch (error) {
    console.error(
      "Admin sign-in rate limit could not be checked.",
      error instanceof Error ? error.message : "Unknown error",
    );
    return {
      error: "Sign-in is temporarily unavailable. Please try again later.",
    };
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
    try {
      await recordFailedLogin(attemptKey);
    } catch (error) {
      console.error(
        "Failed admin sign-in could not be rate limited.",
        error instanceof Error ? error.message : "Unknown error",
      );
      return {
        error: "Sign-in is temporarily unavailable. Please try again later.",
      };
    }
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
    try {
      await recordFailedLogin(attemptKey);
    } catch (error) {
      console.error(
        "Failed admin sign-in could not be rate limited.",
        error instanceof Error ? error.message : "Unknown error",
      );
      return {
        error: "Sign-in is temporarily unavailable. Please try again later.",
      };
    }
    return { error: "Email or password is incorrect." };
  }

  try {
    await prisma.$transaction([
      prisma.adminLoginAttempt.deleteMany({ where: { key: attemptKey } }),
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
  const admin = await requireAdmin();
  try {
    await prisma.adminAuditLog.create({
      data: {
        actorId: admin.id,
        action: "auth.logout",
        entity: "admin",
        entityId: admin.id,
      },
    });
  } catch (error) {
    console.error(
      "Admin sign-out could not be recorded.",
      error instanceof Error ? error.message : "Unknown error",
    );
  }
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

export async function deleteInquiry(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const admin = await requireInquiryManager();
  const id = z.string().trim().min(1).max(64).safeParse(formData.get("id"));
  if (!id.success) {
    return { error: "Choose a valid inquiry to delete." };
  }

  try {
    await prisma.$transaction(async (transaction) => {
      const inquiry = await transaction.inquiry.findUnique({
        where: { id: id.data },
        select: {
          id: true,
          name: true,
          email: true,
          subject: true,
          status: true,
        },
      });
      if (!inquiry) {
        throw new Error("INQUIRY_NOT_FOUND");
      }
      await transaction.inquiry.delete({ where: { id: inquiry.id } });
      await transaction.adminAuditLog.create({
        data: {
          actorId: admin.id,
          action: "inquiry.delete",
          entity: "inquiry",
          entityId: inquiry.id,
          metadata: {
            name: inquiry.name,
            email: inquiry.email,
            subject: inquiry.subject,
            status: inquiry.status,
          },
        },
      });
    });
  } catch (error) {
    if (error instanceof Error && error.message === "INQUIRY_NOT_FOUND") {
      return { error: "This inquiry was already deleted. Refresh the list." };
    }
    console.error(
      "Inquiry could not be deleted.",
      error instanceof Error ? error.message : "Unknown error",
    );
    return { error: "We couldn't delete this inquiry. Please try again." };
  }

  revalidatePath("/admin");
  return { success: "Inquiry permanently deleted and recorded in activity." };
}

export async function updateInquiryStatus(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const admin = await requireInquiryManager();
  const parsed = z.object({
    id: z.string().trim().min(1).max(64),
    status: z.enum(["NEW", "IN_PROGRESS", "RESOLVED"]),
  }).safeParse({
    id: formData.get("id"),
    status: formData.get("status"),
  });
  if (!parsed.success) {
    return { error: "Choose an inquiry and a valid status." };
  }

  try {
    const changed = await prisma.$transaction(async (transaction) => {
      const inquiry = await transaction.inquiry.findUnique({
        where: { id: parsed.data.id },
        select: { id: true, status: true },
      });
      if (!inquiry) {
        throw new Error("INQUIRY_NOT_FOUND");
      }
      if (inquiry.status === parsed.data.status) {
        return false;
      }

      await transaction.inquiry.update({
        where: { id: inquiry.id },
        data: { status: parsed.data.status },
      });
      await transaction.adminAuditLog.create({
        data: {
          actorId: admin.id,
          action: "inquiry.status.update",
          entity: "inquiry",
          entityId: inquiry.id,
          metadata: { from: inquiry.status, to: parsed.data.status },
        },
      });
      return true;
    });

    revalidatePath("/admin");
    return {
      success: changed ? "Inquiry status updated." : "Inquiry already has that status.",
    };
  } catch (error) {
    if (error instanceof Error && error.message === "INQUIRY_NOT_FOUND") {
      return { error: "This inquiry no longer exists. Refresh the list." };
    }
    console.error(
      "Inquiry status could not be updated.",
      error instanceof Error ? error.message : "Unknown error",
    );
    return { error: "We couldn't update this inquiry. Please try again." };
  }
}
