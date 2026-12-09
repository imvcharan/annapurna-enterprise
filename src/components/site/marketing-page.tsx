import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import ContactIcon from "@/components/site/contact-icon";
import InquiryForm from "@/components/site/inquiry-form";
import PartnerLogoCarousel from "@/components/site/partner-logo-carousel";
import ImpactVideoPlayer from "@/components/site/impact-video-player";
import type { PageCard, PageSection, SitePage } from "@/lib/site-pages";
import type { PartnerLogo } from "@/lib/partner-data";
import styles from "./marketing-page.module.css";

function ArrowIcon() {
  return (
    <svg aria-hidden="true" fill="none" viewBox="0 0 20 20">
      <path d="M4.5 15.5 15 5M6 5h9v9" />
    </svg>
  );
}

function ActionLink({
  href,
  children,
  secondary = false,
}: {
  href: string;
  children: ReactNode;
  secondary?: boolean;
}) {
  const className = secondary ? styles.secondaryAction : styles.primaryAction;
  const content = (
    <>
      {children}
      <ArrowIcon />
    </>
  );

  if (href.startsWith("tel:") || href.startsWith("mailto:")) {
    return (
      <a className={className} href={href}>
        {content}
      </a>
    );
  }

  return (
    <Link className={className} href={href}>
      {content}
    </Link>
  );
}

function PageHero({ page }: { page: SitePage }) {
  const isCentered = page.heroVariant === "centered";

  return (
    <section
      className={`${styles.hero} ${isCentered ? styles.centeredHero : ""}`}
      aria-labelledby="page-title"
    >
      <div className={styles.heroHalo} aria-hidden="true" />
      <div
        className={`${styles.container} ${styles.heroGrid} ${
          isCentered ? styles.centeredHeroGrid : ""
        }`}
      >
        <div
          className={`${styles.heroCopy} ${
            isCentered ? styles.centeredHeroCopy : ""
          }`}
        >
          <nav className={styles.breadcrumbs} aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span>{page.eyebrow}</span>
          </nav>
          <p className={styles.eyebrow}>
            <span aria-hidden="true" />
            {page.eyebrow}
          </p>
          <h1 id="page-title">
            {page.title}
            <span>{page.accent}</span>
          </h1>
          <p className={styles.heroDescription}>{page.description}</p>
          <div className={styles.heroActions}>
            <ActionLink href={page.primaryAction.href}>
              {page.primaryAction.label}
            </ActionLink>
            {page.secondaryAction && (
              <ActionLink
                href={page.secondaryAction.href}
                secondary
              >
                {page.secondaryAction.label}
              </ActionLink>
            )}
          </div>
          <div className={styles.heroFootnote}>
            <span className={styles.heroRule} aria-hidden="true" />
            <span>Thoughtful sourcing. Reliable delivery. Real-world impact.</span>
          </div>
        </div>

        {!isCentered && (
          <div className={styles.heroVisual}>
            <div className={styles.heroImage}>
              <Image
                src={page.image}
                alt={page.imageAlt}
                fill
                loading="eager"
                sizes="(max-width: 760px) 100vw, 48vw"
              />
              <span className={styles.imageShade} aria-hidden="true" />
              <span className={styles.heroImageLabel}>{page.imageLabel}</span>
            </div>
            <div className={styles.heroNote}>
              <span className={styles.heroNoteIcon} aria-hidden="true">
                <svg fill="none" viewBox="0 0 24 24">
                  <path d="M12 3.5 19 7v5.1c0 4.2-2.9 7-7 8.4-4.1-1.4-7-4.2-7-8.4V7l7-3.5Z" />
                  <path d="m9 12 2 2 4-4" />
                </svg>
              </span>
              <span>
                <strong>One partner</strong>
                <small>From sourcing to last-mile delivery</small>
              </span>
            </div>
            <span className={styles.heroIndex} aria-hidden="true">
              AN / 01
            </span>
          </div>
        )}
      </div>
    </section>
  );
}

function SectionHeading({
  eyebrow,
  title,
  intro,
}: {
  eyebrow: string;
  title: string;
  intro?: string;
}) {
  return (
    <header className={styles.sectionHeading}>
      <div>
        <p className={styles.sectionEyebrow}>{eyebrow}</p>
        <h2>{title}</h2>
      </div>
      {intro && <p className={styles.sectionIntro}>{intro}</p>}
    </header>
  );
}

function Card({ card }: { card: PageCard }) {
  return (
    <article
      className={`${styles.card} ${card.image ? "" : styles.textCard}`}
      id={card.id}
    >
      {card.image ? (
        <div
          className={`${styles.cardImage} ${
            card.video ? styles.videoCardImage : ""
          }`}
        >
          {card.video ? (
            <ImpactVideoPlayer
              src={card.video}
              title={card.title}
              poster={card.image}
            />
          ) : (
            <Image
              src={card.image}
              alt={card.alt ?? ""}
              fill
              sizes="(max-width: 620px) 100vw, (max-width: 1000px) 50vw, 33vw"
            />
          )}
          {card.label && <span className={styles.cardLabel}>{card.label}</span>}
        </div>
      ) : (
        <div className={styles.cardTop}>
          <span className={styles.cardLabel}>{card.label ?? "Annapurna"}</span>
          {card.href && (
            <span className={styles.cardMark} aria-hidden="true">
              <ArrowIcon />
            </span>
          )}
        </div>
      )}
      <div className={styles.cardBody}>
        <h3>
          {card.href ? (
            <Link href={card.href}>{card.title}</Link>
          ) : (
            card.title
          )}
        </h3>
        <p>{card.description}</p>
        {card.bullets && (
          <ul className={styles.cardBullets}>
            {card.bullets.map((bullet) => (
              <li key={bullet}>{bullet}</li>
            ))}
          </ul>
        )}
        {card.href && (
          <Link className={styles.cardLink} href={card.href}>
            {card.linkLabel ?? "Explore"} <ArrowIcon />
          </Link>
        )}
        {card.quoteHref && (
          <Link
            aria-label={`Request a quote for ${card.title}`}
            className={styles.cardLink}
            href={card.quoteHref}
          >
            Request a quote <ArrowIcon />
          </Link>
        )}
      </div>
    </article>
  );
}

function CardsSection({
  section,
}: {
  section: Extract<PageSection, { type: "cards" }>;
}) {
  return (
    <section
      className={styles.cardsSection}
      data-tone={section.tone ?? "light"}
      aria-label={section.title}
    >
      <div className={styles.container}>
        <SectionHeading
          eyebrow={section.eyebrow}
          title={section.title}
          intro={section.intro}
        />
        <div
          className={styles.cardGrid}
          data-columns={section.columns ?? 3}
          data-card-layout={section.cardLayout}
        >
          {section.cards.map((card) => (
            <Card card={card} key={`${section.title}-${card.title}`} />
          ))}
        </div>
      </div>
    </section>
  );
}

function StatsSection({
  section,
}: {
  section: Extract<PageSection, { type: "stats" }>;
}) {
  return (
    <section className={styles.statsSection} aria-label={section.title ?? section.eyebrow}>
      <div className={`${styles.container} ${styles.statsPanel}`}>
        {section.eyebrow && (
          <p className={styles.statsEyebrow}>{section.eyebrow}</p>
        )}
        {section.title && <h2>{section.title}</h2>}
        <div className={styles.statsGrid}>
          {section.items.map((item) => (
            <div className={styles.stat} key={item.label}>
              <strong>{item.value}</strong>
              <span>{item.label}</span>
              {item.detail && <small>{item.detail}</small>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function StepsSection({
  section,
}: {
  section: Extract<PageSection, { type: "steps" }>;
}) {
  return (
    <section className={styles.stepsSection} id="our-approach">
      <div className={styles.container}>
        <SectionHeading
          eyebrow={section.eyebrow}
          title={section.title}
          intro={section.intro}
        />
        <ol className={styles.stepsGrid} data-count={section.items.length}>
          {section.items.map((item) => (
            <li className={styles.step} key={item.number}>
              <span className={styles.stepNumber}>{item.number}</span>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function StorySection({
  section,
}: {
  section: Extract<PageSection, { type: "story" }>;
}) {
  return (
    <section className={styles.storySection}>
      <div
        className={`${styles.container} ${styles.storyGrid}`}
        data-reverse={section.reverse ?? false}
      >
        <div className={styles.storyImage}>
          {section.video ? (
            <ImpactVideoPlayer
              src={section.video}
              title={section.title}
              poster={section.image}
            />
          ) : (
            <Image
              src={section.image}
              alt={section.alt}
              fill
              sizes="(max-width: 760px) 100vw, 48vw"
            />
          )}
          <span className={styles.storyImageBorder} aria-hidden="true" />
        </div>
        <div className={styles.storyCopy}>
          <p className={styles.sectionEyebrow}>{section.eyebrow}</p>
          <h2>{section.title}</h2>
          {section.paragraphs.map((paragraph) => (
            <p className={styles.storyParagraph} key={paragraph}>
              {paragraph}
            </p>
          ))}
          {section.bullets && (
            <ul className={styles.storyBullets}>
              {section.bullets.map((bullet) => (
                <li key={bullet}>
                  <span aria-hidden="true">✓</span>
                  {bullet}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}

function PartnersSection({
  section,
  partners,
}: {
  section: Extract<PageSection, { type: "partners" }>;
  partners: PartnerLogo[];
}) {
  return (
    <section className={styles.partnersSection}>
      <div className={styles.container}>
        <SectionHeading
          eyebrow={section.eyebrow}
          title={section.title}
          intro={section.intro}
        />
        <PartnerLogoCarousel partners={partners} />
      </div>
    </section>
  );
}

function ArticleSection({
  section,
}: {
  section: Extract<PageSection, { type: "article" }>;
}) {
  return (
    <article className={styles.articleSection}>
      <div className={styles.articleBody}>
        {section.date && <p className={styles.articleDate}>{section.date}</p>}
        {section.paragraphs.map((paragraph) => (
          <p className={styles.articleLead} key={paragraph}>
            {paragraph}
          </p>
        ))}
        {section.sections.map((item, index) => (
          <section className={styles.articleSubsection} key={item.title}>
            <span className={styles.articleNumber}>
              {String(index + 1).padStart(2, "0")}
            </span>
            <div>
              <h2>{item.title}</h2>
              {item.paragraphs?.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              {item.bullets && (
                <ul>
                  {item.bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        ))}
      </div>
    </article>
  );
}

function ContactSection() {
  return (
    <section className={styles.contactSection} id="contact-form">
      <div className={`${styles.container} ${styles.contactGrid}`}>
        <div className={styles.contactDetails}>
          <p className={styles.sectionEyebrow}>Talk to our team</p>
          <h2>
            Let’s move
            <span>your mission forward.</span>
          </h2>
          <p className={styles.contactIntro}>
            Connect with us for product quotes, CSR partnerships, NGO
            collaborations, or emergency support.
          </p>
          <a className={styles.contactDetail} href="tel:+917278210669">
            <span className={styles.contactIcon} aria-hidden="true">
              <ContactIcon name="phone" />
            </span>
            <span>
              <small>Call us</small>
              <strong>+91 72782 10669</strong>
            </span>
          </a>
          <a
            className={styles.contactDetail}
            href="mailto:annapurnaenterprises1965@gmail.com"
          >
            <span className={styles.contactIcon} aria-hidden="true">
              <ContactIcon name="email" />
            </span>
            <span>
              <small>Email</small>
              <strong>annapurnaenterprises1965@gmail.com</strong>
            </span>
          </a>
          <a
            className={styles.contactDetail}
            href="https://wa.me/917278210669"
          >
            <span className={styles.contactIcon} aria-hidden="true">
              <ContactIcon name="whatsapp" />
            </span>
            <span>
              <small>WhatsApp</small>
              <strong>+91 72782 10669</strong>
            </span>
          </a>
          <div className={styles.contactDetail}>
            <span className={styles.contactIcon} aria-hidden="true">
              <ContactIcon name="clock" />
            </span>
            <span>
              <small>Business hours</small>
              <strong>Monday–Saturday · 9:00 AM–6:00 PM</strong>
            </span>
          </div>
          <div className={styles.officeNote}>
            <span className={styles.contactIcon} aria-hidden="true">
              <ContactIcon name="office" />
            </span>
            <div>
              <strong>Head office</strong>
              <span>Bangalore, Karnataka, India</span>
            </div>
          </div>
          <div className={styles.officeNote}>
            <span className={styles.contactIcon} aria-hidden="true">
              <ContactIcon name="location" />
            </span>
            <div>
              <strong>Regional offices</strong>
              <small>Kolkata, Pune, Lucknow, Guwahati, and Patna.</small>
            </div>
          </div>
        </div>
        <InquiryForm />
      </div>
    </section>
  );
}

function CtaSection({
  section,
}: {
  section: Extract<PageSection, { type: "cta" }>;
}) {
  return (
    <section className={styles.ctaSection}>
      <div className={`${styles.container} ${styles.ctaInner}`}>
        <div>
          <p className={styles.sectionEyebrow}>{section.eyebrow}</p>
          <h2>{section.title}</h2>
          <p>{section.description}</p>
        </div>
        <ActionLink href={section.href}>{section.action}</ActionLink>
      </div>
    </section>
  );
}

function renderSection(
  section: PageSection,
  index: number,
  partners: PartnerLogo[],
) {
  const key = `${section.type}-${index}`;

  switch (section.type) {
    case "cards":
      return <CardsSection key={key} section={section} />;
    case "stats":
      return <StatsSection key={key} section={section} />;
    case "steps":
      return <StepsSection key={key} section={section} />;
    case "story":
      return <StorySection key={key} section={section} />;
    case "partners":
      return <PartnersSection key={key} partners={partners} section={section} />;
    case "article":
      return <ArticleSection key={key} section={section} />;
    case "contact":
      return <ContactSection key={key} />;
    case "cta":
      return <CtaSection key={key} section={section} />;
    default:
      return null;
  }
}

export default function MarketingPage({
  page,
  partners,
}: {
  page: SitePage;
  partners: PartnerLogo[];
}) {
  return (
    <main id="main-content" className={styles.main}>
      <PageHero page={page} />
      {page.sections.map((section, index) =>
        renderSection(section, index, partners),
      )}
    </main>
  );
}

export function MarketingPageFallback() {
  return (
    <main id="main-content" className={styles.main}>
      <section className={styles.hero}>
        <div className={`${styles.container} ${styles.loadingShell}`}>
          <p role="status">Loading page…</p>
        </div>
      </section>
    </main>
  );
}
