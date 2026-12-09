import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import MarketingPage from "@/components/site/marketing-page";
import { getPublicPartners } from "@/lib/partners";
import { requireContentEditor } from "@/lib/admin-session";
import {
  homeCmsSchema,
  type HomeCmsContent,
} from "@/lib/home-cms";
import { prisma } from "@/lib/prisma";
import {
  isExistingSitePage,
  sitePageSchema,
} from "@/lib/site-cms";
import styles from "./page-preview.module.css";

export const metadata: Metadata = {
  title: "Page draft preview | Website admin",
  robots: { index: false, follow: false },
};

function HomeDraftPreview({ content }: { content: HomeCmsContent }) {
  return (
    <main className={styles.homePreview}>
      <section className={styles.homeHero}>
        <p>{content.hero.eyebrow}</p>
        <h1>
          {content.hero.title} <span>{content.hero.accent}</span>
        </h1>
        <p>{content.hero.description}</p>
        <div className={styles.previewActions}>
          <Link href={content.hero.primaryAction.href}>
            {content.hero.primaryAction.label}
          </Link>
          <Link href={content.hero.secondaryAction.href}>
            {content.hero.secondaryAction.label}
          </Link>
        </div>
      </section>
      <section className={styles.slideGrid} aria-label="Homepage slides">
        {content.slides.map((slide) => (
          <article key={`${slide.image}-${slide.title}`}>
            <Image
              alt={slide.alt}
              height={180}
              src={slide.image}
              unoptimized
              width={320}
            />
            <small>{slide.category}</small>
            <h2>{slide.title}</h2>
          </article>
        ))}
      </section>
      <div className={styles.homeContentSections}>
        <section>
          <p>{content.services.eyebrow}</p>
          <h2>{content.services.title} {content.services.accent}</h2>
          <p>{content.services.intro}</p>
        </section>
        <section>
          <p>{content.products.eyebrow}</p>
          <h2>{content.products.title} {content.products.accent}</h2>
          <p>{content.products.intro}</p>
        </section>
        <section>
          <p>{content.about.eyebrow}</p>
          <h2>{content.about.title} {content.about.accent}</h2>
          <p>{content.about.intro}</p>
        </section>
        <section>
          <p>{content.csr.eyebrow}</p>
          <h2>{content.csr.title} {content.csr.accent}</h2>
          <p>{content.csr.description}</p>
        </section>
      </div>
    </main>
  );
}

async function DraftPreviewContent({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  await connection();
  await requireContentEditor();
  const { slug } = await params;
  const pageSlug = slug.join("/");
  const isHomepage = pageSlug === "homepage";
  if (!isHomepage && !isExistingSitePage(pageSlug)) {
    notFound();
  }

  const document = await prisma.cmsDocument.findUnique({
    where: { key: isHomepage ? "homepage:content" : `page:${pageSlug}` },
    select: { draftContent: true },
  });
  if (document?.draftContent == null) {
    notFound();
  }

  if (isHomepage) {
    const parsed = homeCmsSchema.safeParse(document.draftContent);
    if (!parsed.success) {
      notFound();
    }
    return <HomeDraftPreview content={parsed.data} />;
  }

  const parsed = sitePageSchema.safeParse(document.draftContent);
  if (!parsed.success) {
    notFound();
  }
  const partners = parsed.data.sections.some(
    (section) => section.type === "partners",
  )
    ? await getPublicPartners()
    : [];

  return <MarketingPage page={parsed.data} partners={partners} />;
}

export default async function PageDraftPreview({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  return (
    <div className={styles.previewShell}>
      <div className={styles.previewNotice}>
        <strong>Private draft preview</strong>
        <span>This content is visible only to signed-in content editors.</span>
        <Link href="/admin?view=site-content">Return to the page editor</Link>
      </div>
      <Suspense fallback={<p className={styles.loading}>Loading draft preview…</p>}>
        <DraftPreviewContent params={params} />
      </Suspense>
    </div>
  );
}
