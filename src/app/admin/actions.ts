"use server";

import { compare } from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  clearAdminSession,
  createAdminSession,
  requireSuperadmin,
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

  const admin = await prisma.adminUser.findUnique({
    where: { email: credentials.data.email },
    select: { id: true, passwordHash: true, role: true },
  });

  if (
    !admin ||
    admin.role !== "SUPERADMIN" ||
    !(await compare(credentials.data.password, admin.passwordHash))
  ) {
    return { error: "Email or password is incorrect." };
  }

  await createAdminSession(admin.id);
  redirect("/admin");
}

export async function logoutAdmin() {
  await requireSuperadmin();
  await clearAdminSession();
  redirect("/admin/login");
}

export async function saveSiteContent(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireSuperadmin();

  const content = siteContentSchema.safeParse({
    heroEyebrow: formData.get("heroEyebrow"),
    heroTitle: formData.get("heroTitle"),
    heroTitleAccent: formData.get("heroTitleAccent"),
    heroDescription: formData.get("heroDescription"),
  });

  if (!content.success) {
    return { error: "Please review the content fields and try again." };
  }

  await prisma.siteContent.upsert({
    where: { id: "homepage" },
    create: { id: "homepage", ...content.data },
    update: content.data,
  });

  revalidatePath("/");
  revalidatePath("/admin");
  return { success: "Homepage content saved." };
}

export async function updateInquiryStatus(formData: FormData) {
  await requireSuperadmin();

  const update = inquiryStatusSchema.safeParse({
    id: formData.get("id"),
    status: formData.get("status"),
  });
  if (!update.success) {
    throw new Error("Invalid inquiry status update.");
  }

  await prisma.inquiry.update({
    where: { id: update.data.id },
    data: { status: update.data.status },
  });

  revalidatePath("/admin");
}
