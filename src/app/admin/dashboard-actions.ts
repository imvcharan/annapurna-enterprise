"use server";

import { z } from "zod";
import { requireInquiryManager } from "@/lib/admin-session";
import { prisma } from "@/lib/prisma";

const timestampSchema = z.string().datetime({ offset: true });

export async function getNewInquiryAlerts(sinceIso: string) {
  await requireInquiryManager();
  const parsed = timestampSchema.safeParse(sinceIso);
  if (!parsed.success) {
    throw new Error("Invalid inquiry notification cursor.");
  }

  const since = new Date(
    Math.max(
      new Date(parsed.data).getTime(),
      Date.now() - 24 * 60 * 60 * 1000,
    ),
  );
  const inquiries = await prisma.inquiry.findMany({
    where: { createdAt: { gt: since } },
    orderBy: { createdAt: "asc" },
    take: 25,
    select: {
      id: true,
      name: true,
      subject: true,
      createdAt: true,
    },
  });

  return inquiries.map((inquiry) => ({
    ...inquiry,
    createdAt: inquiry.createdAt.toISOString(),
  }));
}
