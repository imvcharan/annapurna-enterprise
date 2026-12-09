import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import type { AdminRole } from "@prisma/client";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const cookieName = "annapurna_admin_session";
const sessionLifetimeSeconds = 60 * 60 * 8;
const sessionPayloadSchema = z.object({
  sub: z.string().min(1),
  exp: z.number().int(),
  ver: z.number().int().nonnegative(),
});

function getSessionSecret() {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("ADMIN_SESSION_SECRET must be set to at least 32 characters.");
  }
  return secret;
}

function sign(value: string) {
  return createHmac("sha256", getSessionSecret())
    .update(value)
    .digest("base64url");
}

function readSession(token: string) {
  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra) {
    return null;
  }

  const expectedSignature = Buffer.from(sign(payload));
  const receivedSignature = Buffer.from(signature);
  if (
    expectedSignature.length !== receivedSignature.length ||
    !timingSafeEqual(expectedSignature, receivedSignature)
  ) {
    return null;
  }

  let decoded: unknown;
  try {
    decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
  } catch {
    return null;
  }

  const parsed = sessionPayloadSchema.safeParse(decoded);
  if (!parsed.success || parsed.data.exp <= Math.floor(Date.now() / 1000)) {
    return null;
  }

  return parsed.data;
}

export async function createAdminSession(
  userId: string,
  sessionVersion: number,
) {
  const expiresAt = Math.floor(Date.now() / 1000) + sessionLifetimeSeconds;
  const payload = Buffer.from(
    JSON.stringify({ sub: userId, exp: expiresAt, ver: sessionVersion }),
  ).toString("base64url");
  const token = `${payload}.${sign(payload)}`;

  (await cookies()).set(cookieName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: sessionLifetimeSeconds,
  });
}

export async function clearAdminSession() {
  (await cookies()).delete(cookieName);
}

export async function getAdminUser() {
  const token = (await cookies()).get(cookieName)?.value;
  if (!token) {
    return null;
  }

  const session = readSession(token);
  if (!session) {
    return null;
  }

  return prisma.adminUser.findUnique({
    where: {
      id: session.sub,
      sessionVersion: session.ver,
      isActive: true,
    },
    select: { id: true, email: true, role: true },
  });
}

export async function requireRole(roles: readonly AdminRole[]) {
  const admin = await getAdminUser();
  if (!admin || !roles.includes(admin.role)) {
    redirect("/admin/login");
  }
  return admin;
}

export async function requireAdmin() {
  return requireRole(["SUPERADMIN", "ADMIN", "EDITOR"]);
}

export async function requireContentEditor() {
  return requireRole(["SUPERADMIN", "ADMIN", "EDITOR"]);
}

export async function requireInquiryManager() {
  return requireRole(["SUPERADMIN", "ADMIN"]);
}

export async function requireAccountManager() {
  return requireRole(["SUPERADMIN", "ADMIN"]);
}
