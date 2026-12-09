import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/prisma";

export async function getPublicPartners() {
  "use cache";
  cacheLife("hours");
  cacheTag("partners");

  const partners = await prisma.partner.findMany({
    where: { isVisible: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      logoPath: true,
      websiteUrl: true,
    },
  });

  return partners;
}
