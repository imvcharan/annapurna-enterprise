"use server";

import { randomBytes, createHash } from "node:crypto";
import { compare, hash } from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  clearAdminSession,
  requireAccountManager,
  requireAdmin,
} from "@/lib/admin-session";
import type { FormState } from "@/lib/form-state";
import { prisma } from "@/lib/prisma";
import { sendSmtpEmail } from "@/lib/smtp-email";
import { SITE_URL } from "@/lib/seo";

const resetRequestSchema = z.object({
  email: z.string().trim().email().max(254).transform((email) => email.toLowerCase()),
});

const tokenSchema = z.string().trim().min(32).max(200);
const passwordSchema = z
  .string()
  .min(12, "Use at least 12 characters.")
  .max(200)
  .refine(
    (password) => Buffer.byteLength(password, "utf8") <= 72,
    "Use no more than 72 bytes.",
  );

const inviteSchema = z.object({
  email: z.string().trim().email().max(254).transform((email) => email.toLowerCase()),
  role: z.enum(["ADMIN", "EDITOR"]),
});

const updateRoleSchema = z.object({
  id: z.string().min(1).max(64),
  role: z.enum(["ADMIN", "EDITOR"]),
});

const accountIdSchema = z.string().min(1).max(64);
const changePasswordSchema = z.object({
  currentPassword: z.string().min(1).max(200),
  password: passwordSchema,
});

function hashAccessToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

function accessLink(token: string) {
  const url = new URL("/admin/reset-password", SITE_URL);
  url.searchParams.set("token", token);
  return url.toString();
}

export async function requestPasswordReset(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = resetRequestSchema.safeParse({
    email: formData.get("email"),
  });
  if (!parsed.success) {
    return { error: "Enter a valid email address." };
  }

  const genericSuccess =
    "If an active admin account matches that email, a secure reset link will be sent.";

  try {
    const user = await prisma.adminUser.findUnique({
      where: { email: parsed.data.email },
      select: { id: true, email: true, isActive: true },
    });
    if (!user?.isActive) {
      return { success: genericSuccess };
    }

    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const recentRequests = await prisma.adminAccessToken.count({
      where: {
        adminUserId: user.id,
        purpose: "PASSWORD_RESET",
        createdAt: { gte: oneHourAgo },
      },
    });
    if (recentRequests >= 3) {
      return { success: genericSuccess };
    }

    const token = randomBytes(32).toString("base64url");
    const tokenHash = hashAccessToken(token);
    const now = new Date();

    await prisma.$transaction([
      prisma.adminAccessToken.updateMany({
        where: {
          adminUserId: user.id,
          purpose: "PASSWORD_RESET",
          usedAt: null,
        },
        data: { usedAt: now },
      }),
      prisma.adminAccessToken.create({
        data: {
          adminUserId: user.id,
          purpose: "PASSWORD_RESET",
          tokenHash,
          expiresAt: new Date(Date.now() + 30 * 60 * 1000),
        },
      }),
    ]);

    try {
      await sendSmtpEmail({
        to: user.email,
        subject: "Reset your Annapurna admin password",
        text: [
          "A password reset was requested for your Annapurna admin account.",
          "",
          "Use this one-time link within 30 minutes:",
          accessLink(token),
          "",
          "If you did not request this, you can ignore this email.",
        ].join("\n"),
      });
    } catch (error) {
      await prisma.adminAccessToken.updateMany({
        where: { tokenHash, usedAt: null },
        data: { usedAt: new Date() },
      });
      console.error(
        "Admin password reset email could not be delivered.",
        error instanceof Error ? error.message : "Unknown error",
      );
    }
  } catch (error) {
    console.error(
      "Admin password reset could not be requested.",
      error instanceof Error ? error.message : "Unknown error",
    );
    return {
      error: "Password reset is temporarily unavailable. Please try again later.",
    };
  }

  return { success: genericSuccess };
}

export async function completeAdminPasswordReset(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const token = tokenSchema.safeParse(formData.get("token"));
  const password = passwordSchema.safeParse(formData.get("password"));
  if (!token.success || !password.success) {
    return {
      error: password.error?.issues[0]?.message ?? "This reset link is invalid.",
    };
  }

  const tokenHash = hashAccessToken(token.data);
  const accessToken = await prisma.adminAccessToken.findUnique({
    where: { tokenHash },
    select: {
      id: true,
      adminUserId: true,
      purpose: true,
      expiresAt: true,
      usedAt: true,
      adminUser: { select: { isActive: true } },
    },
  });
  if (
    !accessToken ||
    accessToken.usedAt ||
    accessToken.expiresAt <= new Date() ||
    !accessToken.adminUser.isActive
  ) {
    return { error: "This link is invalid or has expired. Request a new one." };
  }

  const passwordHash = await hash(password.data, 12);
  const now = new Date();
  try {
    await prisma.$transaction(async (transaction) => {
      const claimed = await transaction.adminAccessToken.updateMany({
        where: {
          id: accessToken.id,
          usedAt: null,
          expiresAt: { gt: now },
        },
        data: { usedAt: now },
      });
      if (claimed.count !== 1) {
        throw new Error("Reset token was already consumed.");
      }

      await transaction.adminUser.update({
        where: { id: accessToken.adminUserId, isActive: true },
        data: {
          passwordHash,
          sessionVersion: { increment: 1 },
          ...(accessToken.purpose === "INVITATION"
            ? { invitationAcceptedAt: now }
            : {}),
        },
      });
      await transaction.adminAccessToken.updateMany({
        where: {
          adminUserId: accessToken.adminUserId,
          usedAt: null,
        },
        data: { usedAt: now },
      });
      await transaction.adminAuditLog.create({
        data: {
          actorId: accessToken.adminUserId,
          action:
            accessToken.purpose === "INVITATION"
              ? "admin.invite.accept"
              : "auth.password.reset",
          entity: "admin",
          entityId: accessToken.adminUserId,
        },
      });
    });
  } catch (error) {
    console.error(
      "Admin password reset could not be completed.",
      error instanceof Error ? error.message : "Unknown error",
    );
    return { error: "We couldn't reset your password. Request a new link." };
  }

  await clearAdminSession();
  redirect("/admin/login?passwordReset=1");
}

export async function changeOwnAdminPassword(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const admin = await requireAdmin();
  const parsed = changePasswordSchema.safeParse({
    currentPassword: formData.get("currentPassword"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return {
      error:
        parsed.error.issues[0]?.message ?? "Review the password fields and try again.",
    };
  }

  const user = await prisma.adminUser.findUnique({
    where: { id: admin.id, isActive: true },
    select: { passwordHash: true },
  });
  if (!user || !(await compare(parsed.data.currentPassword, user.passwordHash))) {
    return { error: "Your current password is incorrect." };
  }

  try {
    const passwordHash = await hash(parsed.data.password, 12);
    await prisma.$transaction([
      prisma.adminUser.update({
        where: { id: admin.id },
        data: {
          passwordHash,
          sessionVersion: { increment: 1 },
        },
      }),
      prisma.adminAccessToken.updateMany({
        where: { adminUserId: admin.id, usedAt: null },
        data: { usedAt: new Date() },
      }),
      prisma.adminAuditLog.create({
        data: {
          actorId: admin.id,
          action: "auth.password.change",
          entity: "admin",
          entityId: admin.id,
        },
      }),
    ]);
  } catch (error) {
    console.error(
      "Admin password could not be changed.",
      error instanceof Error ? error.message : "Unknown error",
    );
    return { error: "We couldn't update your password. Please try again." };
  }

  await clearAdminSession();
  redirect("/admin/login?passwordChanged=1");
}

export async function inviteAdmin(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const actor = await requireAccountManager();
  const parsed = inviteSchema.safeParse({
    email: formData.get("email"),
    role: formData.get("role"),
  });
  if (!parsed.success) {
    return { error: "Enter a valid email and choose an available role." };
  }

  const existing = await prisma.adminUser.findUnique({
    where: { email: parsed.data.email },
    select: { id: true, isActive: true, role: true },
  });
  let retryingInvite = false;
  if (existing?.role === "SUPERADMIN" || existing?.isActive) {
    return { error: "An admin account already exists for that email." };
  }
  if (existing) {
    const latestAdminEvent = await prisma.adminAuditLog.findFirst({
      where: { entity: "admin", entityId: existing.id },
      orderBy: { createdAt: "desc" },
      select: { action: true },
    });
    if (latestAdminEvent?.action !== "admin.invite.delivery_failed") {
      return {
        error:
          "An inactive account already exists. Only failed invitations can be retried here.",
      };
    }
    retryingInvite = true;
  }

  const inviteToken = randomBytes(32).toString("base64url");
  const temporaryPassword = randomBytes(48).toString("base64url");
  const invitationSentAt = new Date();
  let invitedUserId: string;

  try {
    if (existing) {
      invitedUserId = existing.id;
      await prisma.$transaction(async (transaction) => {
        const reactivated = await transaction.adminUser.updateMany({
          where: { id: existing.id, isActive: false },
          data: {
            role: parsed.data.role,
            isActive: true,
            invitationSentAt,
            sessionVersion: { increment: 1 },
          },
        });
        if (reactivated.count !== 1) {
          throw new Error("The inactive account changed before the retry.");
        }

        await transaction.adminAccessToken.updateMany({
          where: {
            adminUserId: existing.id,
            purpose: "INVITATION",
            usedAt: null,
          },
          data: { usedAt: new Date() },
        });
        await transaction.adminAccessToken.create({
          data: {
            adminUserId: existing.id,
            tokenHash: hashAccessToken(inviteToken),
            purpose: "INVITATION",
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
          },
        });
        await transaction.adminAuditLog.create({
          data: {
            actorId: actor.id,
            action: "admin.invite.resend",
            entity: "admin",
            entityId: existing.id,
            metadata: { role: parsed.data.role, email: parsed.data.email },
          },
        });
      });
    } else {
      const user = await prisma.$transaction(async (transaction) => {
        const createdUser = await transaction.adminUser.create({
          data: {
            email: parsed.data.email,
            passwordHash: await hash(temporaryPassword, 12),
            role: parsed.data.role,
            isActive: true,
            invitationSentAt,
          },
          select: { id: true },
        });

        await transaction.adminAccessToken.create({
          data: {
            adminUserId: createdUser.id,
            tokenHash: hashAccessToken(inviteToken),
            purpose: "INVITATION",
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
          },
        });
        await transaction.adminAuditLog.create({
          data: {
            actorId: actor.id,
            action: "admin.invite.create",
            entity: "admin",
            entityId: createdUser.id,
            metadata: { role: parsed.data.role, email: parsed.data.email },
          },
        });
        return createdUser;
      });
      invitedUserId = user.id;
    }
  } catch (error) {
    console.error(
      "Admin invitation could not be created.",
      error instanceof Error ? error.message : "Unknown error",
    );
    return { error: "We couldn't create the invitation. Please try again." };
  }

  try {
    await sendSmtpEmail({
      to: parsed.data.email,
      subject: "You have been invited to Annapurna admin",
      text: [
        "You have been invited to manage the Annapurna Enterprises website.",
        `Assigned role: ${parsed.data.role === "ADMIN" ? "Admin" : "Editor"}.`,
        "",
        "Set your password within 24 hours:",
        accessLink(inviteToken),
      ].join("\n"),
    });
  } catch (error) {
    try {
      await prisma.$transaction([
        prisma.adminUser.update({
          where: { id: invitedUserId },
          data: { isActive: false, sessionVersion: { increment: 1 } },
        }),
        prisma.adminAccessToken.updateMany({
          where: {
            adminUserId: invitedUserId,
            purpose: "INVITATION",
            usedAt: null,
          },
          data: { usedAt: new Date() },
        }),
        prisma.adminAuditLog.create({
          data: {
            actorId: actor.id,
            action: "admin.invite.delivery_failed",
            entity: "admin",
            entityId: invitedUserId,
          },
        }),
      ]);
    } catch (cleanupError) {
      console.error(
        "Failed to deactivate an admin account after invitation delivery failed.",
        cleanupError instanceof Error
          ? cleanupError.message
          : "Unknown error",
      );
    }
    console.error(
      "Admin invitation email could not be delivered.",
      error instanceof Error ? error.message : "Unknown error",
    );
    return {
      error:
        "The invitation email could not be delivered. The account was disabled; check email configuration and try again.",
    };
  }

  revalidatePath("/admin");
  return {
    success: `Invitation ${retryingInvite ? "resent" : "sent"} to ${parsed.data.email}.`,
  };
}

export async function resendAdminInvitation(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const actor = await requireAccountManager();
  const id = accountIdSchema.safeParse(formData.get("id"));
  if (!id.success) {
    return { error: "Choose a valid admin account." };
  }

  const target = await prisma.adminUser.findUnique({
    where: { id: id.data },
    select: {
      id: true,
      email: true,
      role: true,
      isActive: true,
      invitationAcceptedAt: true,
    },
  });
  if (!target || target.role === "SUPERADMIN") {
    return { error: "That invitation is unavailable." };
  }
  if (!target.isActive || target.invitationAcceptedAt) {
    return { error: "Only an active, unaccepted invitation can be resent." };
  }

  const hourAgo = new Date(Date.now() - 60 * 60 * 1000);
  const recentInvitations = await prisma.adminAccessToken.count({
    where: {
      adminUserId: target.id,
      purpose: "INVITATION",
      createdAt: { gte: hourAgo },
    },
  });
  if (recentInvitations >= 3) {
    return { error: "This invitation has reached its resend limit. Try again later." };
  }

  const token = randomBytes(32).toString("base64url");
  const now = new Date();
  try {
    await prisma.$transaction(async (transaction) => {
      const updated = await transaction.adminUser.updateMany({
        where: {
          id: target.id,
          isActive: true,
          invitationAcceptedAt: null,
        },
        data: { invitationSentAt: now },
      });
      if (updated.count !== 1) {
        throw new Error("The invitation state changed before it could be resent.");
      }
      await transaction.adminAccessToken.updateMany({
        where: {
          adminUserId: target.id,
          purpose: "INVITATION",
          usedAt: null,
        },
        data: { usedAt: now },
      });
      await transaction.adminAccessToken.create({
        data: {
          adminUserId: target.id,
          tokenHash: hashAccessToken(token),
          purpose: "INVITATION",
          expiresAt: new Date(now.getTime() + 24 * 60 * 60 * 1000),
        },
      });
      await transaction.adminAuditLog.create({
        data: {
          actorId: actor.id,
          action: "admin.invite.resend",
          entity: "admin",
          entityId: target.id,
          metadata: { role: target.role, email: target.email },
        },
      });
    });
  } catch (error) {
    console.error(
      "Admin invitation could not be resent.",
      error instanceof Error ? error.message : "Unknown error",
    );
    return { error: "We couldn't resend this invitation. Please try again." };
  }

  try {
    await sendSmtpEmail({
      to: target.email,
      subject: "You have been invited to Annapurna admin",
      text: [
        "You have been invited to manage the Annapurna Enterprises website.",
        `Assigned role: ${target.role === "ADMIN" ? "Admin" : "Editor"}.`,
        "",
        "Set your password within 24 hours:",
        accessLink(token),
      ].join("\n"),
    });
  } catch (error) {
    try {
      await prisma.$transaction([
        prisma.adminUser.update({
          where: { id: target.id },
          data: { isActive: false, sessionVersion: { increment: 1 } },
        }),
        prisma.adminAccessToken.updateMany({
          where: {
            adminUserId: target.id,
            purpose: "INVITATION",
            usedAt: null,
          },
          data: { usedAt: new Date() },
        }),
        prisma.adminAuditLog.create({
          data: {
            actorId: actor.id,
            action: "admin.invite.delivery_failed",
            entity: "admin",
            entityId: target.id,
          },
        }),
      ]);
    } catch (cleanupError) {
      console.error(
        "Failed to deactivate an admin account after invitation delivery failed.",
        cleanupError instanceof Error
          ? cleanupError.message
          : "Unknown error",
      );
    }
    console.error(
      "Admin invitation email could not be resent.",
      error instanceof Error ? error.message : "Unknown error",
    );
    revalidatePath("/admin");
    return {
      error:
        "The invitation email could not be delivered. The account was disabled; check email configuration and try again.",
    };
  }

  revalidatePath("/admin");
  return { success: `Invitation resent to ${target.email}.` };
}

export async function updateAdminRole(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const actor = await requireAccountManager();
  const parsed = updateRoleSchema.safeParse({
    id: formData.get("id"),
    role: formData.get("role"),
  });
  if (!parsed.success) {
    return { error: "Choose an existing account and valid role." };
  }

  const target = await prisma.adminUser.findUnique({
    where: { id: parsed.data.id },
    select: { id: true, email: true, role: true, isActive: true },
  });
  if (!target) {
    return { error: "That admin account no longer exists." };
  }
  if (target.role === "SUPERADMIN") {
    return {
      error:
        actor.role === "SUPERADMIN"
          ? "The primary Superadmin role cannot be changed here."
          : "That admin account is unavailable.",
    };
  }
  if (target.id === actor.id) {
    return { error: "You cannot change your own role." };
  }

  try {
    await prisma.$transaction([
      prisma.adminUser.update({
        where: { id: target.id },
        data: { role: parsed.data.role },
      }),
      prisma.adminAuditLog.create({
        data: {
          actorId: actor.id,
          action: "admin.role.update",
          entity: "admin",
          entityId: target.id,
          metadata: { email: target.email, from: target.role, to: parsed.data.role },
        },
      }),
    ]);
  } catch (error) {
    console.error(
      "Admin role could not be updated.",
      error instanceof Error ? error.message : "Unknown error",
    );
    return { error: "We couldn't update that role. Please try again." };
  }

  revalidatePath("/admin");
  return { success: "Admin role updated." };
}

export async function deactivateAdmin(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const actor = await requireAccountManager();
  const id = accountIdSchema.safeParse(formData.get("id"));
  if (!id.success) {
    return { error: "Choose a valid admin account." };
  }
  if (id.data === actor.id) {
    return { error: "You cannot deactivate your own account." };
  }

  const target = await prisma.adminUser.findUnique({
    where: { id: id.data },
    select: { id: true, email: true, role: true, isActive: true },
  });
  if (!target) {
    return { error: "That admin account no longer exists." };
  }
  if (!target.isActive) {
    return { success: "This account is already inactive." };
  }

  if (target.role === "SUPERADMIN") {
    return {
      error:
        actor.role === "SUPERADMIN"
          ? "Superadmin accounts are protected from deactivation."
          : "That admin account is unavailable.",
    };
  }

  try {
    await prisma.$transaction([
      prisma.adminUser.update({
        where: { id: target.id },
        data: { isActive: false, sessionVersion: { increment: 1 } },
      }),
      prisma.adminAccessToken.updateMany({
        where: { adminUserId: target.id, usedAt: null },
        data: { usedAt: new Date() },
      }),
      prisma.adminAuditLog.create({
        data: {
          actorId: actor.id,
          action: "admin.account.deactivate",
          entity: "admin",
          entityId: target.id,
          metadata: { email: target.email, role: target.role },
        },
      }),
    ]);
  } catch (error) {
    console.error(
      "Admin account could not be deactivated.",
      error instanceof Error ? error.message : "Unknown error",
    );
    return { error: "We couldn't deactivate that account. Please try again." };
  }

  revalidatePath("/admin");
  return { success: "Admin account deactivated." };
}
