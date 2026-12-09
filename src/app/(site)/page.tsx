import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import HeroSlider from "@/components/site/hero-slider";
import IndiaPresenceMap from "@/components/site/india-presence-map";
import ImpactVideoPlayer from "@/components/site/impact-video-player";
import PartnerLogoCarousel from "@/components/site/partner-logo-carousel";
import ServiceCardCarousel from "@/components/site/service-card-carousel";
import TestimonialCarousel from "@/components/site/testimonial-carousel";
import JsonLd from "@/components/site/json-ld";
import { getHomeCmsContent } from "@/lib/home-cms";
import { getCmsSitePage } from "@/lib/site-cms";
import { getPublicPartners } from "@/lib/partners";
import { SITE_URL } from "@/lib/seo";
import {
  productCards,
  serviceCards,
  type PageCard,
  type SitePage,
} from "@/lib/site-pages";
import styles from "./page.module.css";

const metricIcons = ["coverage", "partners", "delivery", "kits"] as const;
type MetricIconName = (typeof metricIcons)[number];

function MetricIcon({ name }: { name: MetricIconName }) {
  const paths = {
    coverage: (
      <>
        <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
    partners: (
      <>
        <circle cx="9" cy="8" r="3" />
        <path d="M3 20v-1a6 6 0 0 1 12 0v1" />
        <path d="M16 5.5a3 3 0 0 1 0 5.8M17 14a5 5 0 0 1 4 5v1" />
      </>
    ),
    delivery: (
      <>
        <path d="M3 6h11v12H3zM14 10h4l3 3v5h-7" />
        <circle cx="7.5" cy="18" r="1.5" />
        <circle cx="17.5" cy="18" r="1.5" />
      </>
    ),
    kits: (
      <>
        <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" />
        <path d="m4.5 7.7 7.5 4.2 7.5-4.2M12 12v9" />
      </>
    ),
  };

  return (
    <svg
      className={styles.metricIcon}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

function cardsFromPage(page: SitePage | undefined, fallback: PageCard[]) {
  const section = page?.sections.find((item) => item.type === "cards");
  return section?.type === "cards" ? section.cards : fallback;
}

function isImageCard(card: PageCard): card is PageCard & {
  image: string;
  alt: string;
  id: string;
} {
  return Boolean(card.image && card.alt && card.id);
}

function ArrowIcon() {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      viewBox="0 0 20 20"
      className={styles.arrowIcon}
    >
      <path d="M4.5 15.5 15 5M6 5h9v9" />
    </svg>
  );
}

async function HomePageContent() {
  await connection();
  const [content, servicePage, productsPage, partners] = await Promise.all([
    getHomeCmsContent(),
    getCmsSitePage(["services"]),
    getCmsSitePage(["products"]),
    getPublicPartners(),
  ]);
  const services = cardsFromPage(servicePage, serviceCards)
    .filter((service) => service.id !== "csr-support")
    .map((service, index) => ({
      number: service.number ?? String(index + 1).padStart(2, "0"),
      title: service.title,
      description: service.description,
    }));
  const productPreviews = cardsFromPage(productsPage, productCards)
    .filter(isImageCard)
    .slice(0, 4);

  return (
    <main className={styles.main} id="main-content">
      <section className={styles.hero} aria-labelledby="hero-title">
        <div className={styles.heroBackdrop} aria-hidden="true" />
        <div className={`${styles.container} ${styles.heroGrid}`}>
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}>
              <span className={styles.eyebrowMark} aria-hidden="true" />
              {content.hero.eyebrow}
            </p>
            <h1 id="hero-title">
              {content.hero.title}
              <span>{content.hero.accent}</span>
            </h1>
            <p className={styles.heroDescription}>
              {content.hero.description}
            </p>
            <div className={styles.heroActions}>
              <Link
                className={styles.primaryButton}
                href={content.hero.primaryAction.href}
              >
                {content.hero.primaryAction.label} <ArrowIcon />
              </Link>
              <a
                className={styles.secondaryButton}
                href={content.hero.secondaryAction.href}
              >
                {content.hero.secondaryAction.label}
              </a>
            </div>
            <div className={styles.heroFootnote}>
              <span className={styles.footnoteLine} aria-hidden="true" />
              <p>
                {content.hero.footnote}{" "}
                <span>{content.hero.footnoteAccent}</span>
              </p>
            </div>
          </div>

          <div className={styles.heroVisual}>
            <HeroSlider slides={content.slides} />
          </div>
        </div>
        <a className={styles.scrollCue} href="#reach">
          <span>Scroll to discover</span>
          <span aria-hidden="true">&darr;</span>
        </a>
      </section>

      <section
        className={styles.partners}
        aria-labelledby="partners-title"
      >
        <div className={styles.container}>
          <div className={styles.partnerHeading}>
            <p className={styles.sectionEyebrow}>{content.partners.eyebrow}</p>
            <h2 id="partners-title">{content.partners.title}</h2>
          </div>
          <PartnerLogoCarousel partners={partners} />
        </div>
      </section>

      <section className={styles.metrics} id="reach" aria-label="Our reach">
        <div className={`${styles.container} ${styles.metricGrid}`}>
          {content.metrics.map((metric, index) => (
            <div className={styles.metric} key={metric.label}>
              <span className={styles.metricIconBadge} aria-hidden="true">
                <MetricIcon name={metricIcons[index] ?? "coverage"} />
              </span>
              <span className={styles.metricNumber}>{metric.value}</span>
              <span className={styles.metricLabel}>{metric.label}</span>
              {index < content.metrics.length - 1 && (
                <span className={styles.metricDivider} aria-hidden="true" />
              )}
            </div>
          ))}
        </div>
      </section>

      <section
        className={`${styles.section} ${styles.servicesSection}`}
        id="services"
        aria-labelledby="services-title"
      >
        <div className={styles.container}>
          <div className={styles.sectionHeading}>
            <div>
              <p className={styles.sectionEyebrow}>{content.services.eyebrow}</p>
              <h2 id="services-title">
                {content.services.title}
                <span>{content.services.accent}</span>
              </h2>
            </div>
            <p className={styles.sectionIntro}>{content.services.intro}</p>
          </div>

          <div className={styles.serviceShowcase}>
            <ServiceCardCarousel services={services} />
            <Link className={styles.textLink} href={content.services.linkHref}>
              {content.services.linkLabel} <span aria-hidden="true">&rarr;</span>
            </Link>
          </div>
        </div>
      </section>

      <section
        className={`${styles.section} ${styles.solutionsSection}`}
        id="products"
        aria-labelledby="products-title"
      >
        <div className={styles.container}>
          <div className={styles.sectionHeading}>
            <div>
              <p className={styles.sectionEyebrow}>{content.products.eyebrow}</p>
              <h2 id="products-title">
                {content.products.title}
                <span>{content.products.accent}</span>
              </h2>
            </div>
            <p className={styles.sectionIntro}>{content.products.intro}</p>
          </div>

          <div className={styles.solutionGrid}>
            {productPreviews.map((product, index) => (
              <article
                className={styles.solutionCard}
                key={product.id}
              >
                <div className={styles.solutionImage}>
                  <Image
                    src={product.image}
                    alt={product.alt}
                    fill
                    sizes="(max-width: 620px) 100vw, (max-width: 1000px) 50vw, 25vw"
                  />
                  <span className={styles.solutionIndex}>
                    0{index + 1} <span aria-hidden="true">/</span>{" "}
                    {String(productPreviews.length).padStart(2, "0")}
                  </span>
                </div>
                <div className={styles.solutionBody}>
                  <h3>
                    <Link href={`/products#${product.id}`}>{product.title}</Link>
                  </h3>
                  <p>{product.description}</p>
                  <span>{product.label}</span>
                </div>
              </article>
            ))}
          </div>
          <Link className={styles.textLink} href={content.products.linkHref}>
            {content.products.linkLabel} <span aria-hidden="true">&rarr;</span>
          </Link>
        </div>
      </section>

      <section
        className={styles.aboutSection}
        id="about"
        aria-labelledby="about-title"
      >
        <div className={`${styles.container} ${styles.aboutGrid}`}>
          <div className={styles.aboutCopy}>
            <p className={styles.sectionEyebrow}>{content.about.eyebrow}</p>
            <h2 id="about-title">
              {content.about.title}
              <span>{content.about.accent}</span>
            </h2>
            <p className={styles.aboutIntro}>{content.about.intro}</p>
            <ul className={styles.promiseList}>
              {content.about.promises.map((promise, index) => (
                <li key={`${index}-${promise}`}>
                  <span aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {promise}
                </li>
              ))}
            </ul>
          </div>

          <div className={styles.impactFeature} id="impact">
            <div className={styles.impactImage}>
              <ImpactVideoPlayer />
              <span className={styles.impactBadge}>{content.about.imageBadge}</span>
            </div>
            <div className={styles.impactCaption}>
              <div>
                <p>{content.about.imageEyebrow}</p>
                <h3>{content.about.imageTitle}</h3>
              </div>
              <Link
                href="/impact"
                aria-label={content.about.imageLinkLabel}
              >
                <ArrowIcon />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.csrSection} aria-labelledby="csr-title">
        <div className={`${styles.container} ${styles.csrInner}`}>
          <div className={styles.csrIntro}>
            <p className={styles.sectionEyebrow}>{content.csr.eyebrow}</p>
            <h2 id="csr-title">
              {content.csr.title}
              <span>{content.csr.accent}</span>
            </h2>
            <p>{content.csr.description}</p>
            <Link className={styles.csrButton} href={content.csr.buttonHref}>
              {content.csr.buttonLabel} <ArrowIcon />
            </Link>
          </div>
          <ol className={styles.csrSteps}>
            {content.csr.steps.map((step) => (
              <li key={step.number}>
                <span>{step.number}</span>
                <strong>{step.title}</strong>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section
        className={styles.networkSection}
        id="presence"
        aria-label="Our presence and partner voices"
      >
        <div className={`${styles.container} ${styles.networkGrid}`}>
          <article
            className={styles.presencePanel}
            aria-labelledby="presence-title"
          >
            <div className={styles.presenceHeading}>
              <div>
                <p className={styles.sectionEyebrow}>{content.presence.eyebrow}</p>
                <h2 id="presence-title">
                  {content.presence.title}
                  <span>{content.presence.accent}</span>
                </h2>
              </div>
              <div className={styles.presenceStat}>
                <strong>{content.presence.officeCount}</strong>
                <span>{content.presence.officeLabel}</span>
              </div>
            </div>
            <IndiaPresenceMap />
          </article>

          <article
            className={styles.testimonialPanel}
            aria-labelledby="testimonials-title"
          >
            <div className={styles.voiceHeading}>
              <p className={styles.voiceEyebrow}>
                {content.presence.testimonialEyebrow}
              </p>
              <h2 id="testimonials-title">
                {content.presence.testimonialTitle}
              </h2>
            </div>
            <TestimonialCarousel testimonials={content.presence.testimonials} />
          </article>
        </div>
      </section>

      <section
        className={styles.contactSection}
        id="contact"
        aria-labelledby="contact-title"
      >
        <div className={`${styles.container} ${styles.contactInner}`}>
          <p className={styles.contactEyebrow}>{content.contact.eyebrow}</p>
          <h2 id="contact-title">
            {content.contact.title}
            <span>{content.contact.accent}</span>
          </h2>
          <p>{content.contact.description}</p>
          <Link
            className={styles.contactButton}
            href={content.contact.href}
          >
            {content.contact.buttonLabel} <ArrowIcon />
          </Link>
        </div>
      </section>
    </main>
  );
}

export async function generateMetadata(): Promise<Metadata> {
  const content = await getHomeCmsContent();
  return {
    title: content.seo.title,
    description: content.seo.description,
    openGraph: {
      title: content.seo.title,
      description: content.seo.description,
      url: SITE_URL,
      siteName: "Annapurna Enterprises",
      type: "website",
      images: [{ url: content.slides[0].image, alt: content.slides[0].alt }],
    },
  };
}

export default async function HomePage() {
  const content = await getHomeCmsContent();
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          "@id": `${SITE_URL}/#webpage`,
          url: SITE_URL,
          name: content.seo.title,
          description: content.seo.description,
          isPartOf: {
            "@id": `${SITE_URL}/#website`,
          },
          inLanguage: "en-IN",
        }}
      />
      <Suspense fallback={<main className={styles.main} id="main-content" />}>
        <HomePageContent />
      </Suspense>
    </>
  );
}
