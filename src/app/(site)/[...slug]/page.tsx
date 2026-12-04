import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import MarketingPage, {
  MarketingPageFallback,
} from "@/components/site/marketing-page";
import { getSitePage, sitePages } from "@/lib/site-pages";

type RouteProps = {
  params: Promise<{ slug: string[] }>;
};

export function generateStaticParams() {
  return Object.keys(sitePages).map((slug) => ({
    slug: slug.split("/"),
  }));
}

export async function generateMetadata({
  params,
}: RouteProps): Promise<Metadata> {
  const { slug } = await params;
  const page = getSitePage(slug);

  if (!page) {
    return { title: "Page not found" };
  }

  return {
    title: page.eyebrow,
    description: page.description,
  };
}

async function ResolvedContentPage({ params }: RouteProps) {
  const { slug } = await params;
  const page = getSitePage(slug);

  if (!page) {
    notFound();
  }

  return <MarketingPage page={page} />;
}

export default function ContentPage({ params }: RouteProps) {
  return (
    <Suspense fallback={<MarketingPageFallback />}>
      <ResolvedContentPage params={params} />
    </Suspense>
  );
}
