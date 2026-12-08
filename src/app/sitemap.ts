import type { MetadataRoute } from "next";
import { getCanonicalPath, SITE_URL } from "@/lib/seo";
import { sitePages } from "@/lib/site-pages";

const prioritySlugs = new Set([
  "services",
  "products",
  "csr-collaboration",
  "impact",
  "partners",
  "contact",
]);

export default function sitemap(): MetadataRoute.Sitemap {
  const canonicalSlugs = Object.keys(sitePages).filter(
    (slug) => getCanonicalPath(slug) === `/${slug}`,
  );

  return [
    {
      url: SITE_URL,
      changeFrequency: "weekly",
      priority: 1,
    },
    ...canonicalSlugs.map((slug) => ({
      url: new URL(getCanonicalPath(slug), SITE_URL).toString(),
      changeFrequency: "monthly" as const,
      priority: prioritySlugs.has(slug) ? 0.9 : 0.7,
    })),
  ];
}
