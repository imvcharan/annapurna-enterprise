import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { Suspense } from "react";
import MarketingPage, {
  MarketingPageFallback,
} from "@/components/site/marketing-page";
import JsonLd from "@/components/site/json-ld";
import { getCanonicalPath, SITE_NAME, SITE_URL } from "@/lib/seo";
import { getCmsSitePage } from "@/lib/site-cms";
import { getPublicPartners } from "@/lib/partners";
import { sitePages } from "@/lib/site-pages";

type RouteProps = {
  params: Promise<{ slug: string[] }>;
};

const legacyRouteRedirects: Record<string, string> = {
  "request-quote": "/contact",
  product: "/products",
  "product/education-kits": "/products#education-kits",
  "disaster-relief-supplies": "/services#disaster-relief",
  "ngo-procurement": "/services#ngo-procurement",
  "logistics-distribution": "/services#logistics-distribution",
  solutions: "/services",
};

function redirectLegacyRoutes(slug: string[]) {
  const destination = legacyRouteRedirects[slug.join("/")];

  if (destination) {
    permanentRedirect(destination);
  }
}

export function generateStaticParams() {
  return Object.keys(sitePages).map((slug) => ({
    slug: slug.split("/"),
  }));
}

export async function generateMetadata({
  params,
}: RouteProps): Promise<Metadata> {
  const { slug } = await params;
  redirectLegacyRoutes(slug);
  const page = await getCmsSitePage(slug);

  if (!page) {
    return {
      title: "Page not found",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const title = `${page.title} ${page.accent}`.replace(/\s+/g, " ").trim();
  const canonicalPath = getCanonicalPath(slug.join("/"));

  return {
    title: page.seo?.title ?? title,
    description: page.seo?.description ?? page.description,
    robots: page.seo?.noIndex ? { index: false, follow: false } : undefined,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: "website",
      url: canonicalPath,
      siteName: SITE_NAME,
      title: `${page.seo?.title ?? title} | ${SITE_NAME}`,
      description: page.seo?.description ?? page.description,
      images: [
        {
          url: page.image,
          alt: page.imageAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${page.seo?.title ?? title} | ${SITE_NAME}`,
      description: page.seo?.description ?? page.description,
      images: [page.image],
    },
  };
}

async function ResolvedContentPage({ params }: RouteProps) {
  const { slug } = await params;
  redirectLegacyRoutes(slug);
  const page = await getCmsSitePage(slug);

  if (!page) {
    notFound();
  }

  const path = getCanonicalPath(slug.join("/"));
  const pageUrl = new URL(path, SITE_URL).toString();
  const title = `${page.title} ${page.accent}`.replace(/\s+/g, " ").trim();
  const partners = page.sections.some((section) => section.type === "partners")
    ? await getPublicPartners()
    : [];

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          "@id": `${pageUrl}#webpage`,
          url: pageUrl,
          name: title,
          description: page.description,
          isPartOf: {
            "@id": `${SITE_URL}/#website`,
          },
          primaryImageOfPage: {
            "@type": "ImageObject",
            url: new URL(page.image, SITE_URL).toString(),
          },
          inLanguage: "en-IN",
          breadcrumb: {
            "@type": "BreadcrumbList",
            itemListElement: [
              {
                "@type": "ListItem",
                position: 1,
                name: "Home",
                item: SITE_URL,
              },
              {
                "@type": "ListItem",
                position: 2,
                name: title,
                item: pageUrl,
              },
            ],
          },
        }}
      />
      <MarketingPage page={page} partners={partners} />
    </>
  );
}

export default function ContentPage({ params }: RouteProps) {
  return (
    <Suspense fallback={<MarketingPageFallback />}>
      <ResolvedContentPage params={params} />
    </Suspense>
  );
}
