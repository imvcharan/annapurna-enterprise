import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { getCanonicalPath, SITE_URL } from "@/lib/seo";
import { sitePages } from "@/lib/site-pages";
import { getPublicStorySitemapEntries } from "@/lib/stories";

const prioritySlugs = new Set([
  "services",
  "products",
  "csr-collaboration",
  "impact",
  "partners",
  "contact",
]);

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const stories = await getPublicStorySitemapEntries();
  const canonicalSlugs = Object.keys(sitePages).filter(
    (slug) => getCanonicalPath(slug) === `/${slug}`,
  );

  return [
    {
      url: SITE_URL,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: new URL("/stories", SITE_URL).toString(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    ...canonicalSlugs.map((slug) => ({
      url: new URL(getCanonicalPath(slug), SITE_URL).toString(),
      changeFrequency: "monthly" as const,
      priority: prioritySlugs.has(slug) ? 0.9 : 0.7,
    })),
    ...stories.map((story) => ({
      url: new URL(`/stories/${story.slug}`, SITE_URL).toString(),
      lastModified: story.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
