import "server-only";
import { prisma } from "@/lib/prisma";

export const defaultSiteContent = {
  heroEyebrow: "Your trusted supply & logistics partner",
  heroTitle: "Essentials delivered.",
  heroTitleAccent: "Impact multiplied.",
  heroDescription:
    "From disaster relief to long-term CSR programs, we help organizations get the right essentials to the right people, across India.",
};

export type SiteContentFields = typeof defaultSiteContent;

export async function getSiteContent() {
  if (!process.env.DATABASE_URL) {
    return defaultSiteContent;
  }

  const content = await prisma.siteContent.findUnique({
    where: { id: "homepage" },
    select: {
      heroEyebrow: true,
      heroTitle: true,
      heroTitleAccent: true,
      heroDescription: true,
    },
  });

  return content ?? defaultSiteContent;
}
