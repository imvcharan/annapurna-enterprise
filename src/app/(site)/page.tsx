import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import HeroSlider from "@/components/site/hero-slider";
import IndiaPresenceMap from "@/components/site/india-presence-map";
import PartnerLogoCarousel from "@/components/site/partner-logo-carousel";
import TestimonialCarousel from "@/components/site/testimonial-carousel";
import JsonLd from "@/components/site/json-ld";
import { getSiteContent } from "@/lib/site-content";
import { HOME_DESCRIPTION, HOME_TITLE, SITE_URL } from "@/lib/seo";
import styles from "./page.module.css";

const metrics = [
  { value: "22+", label: "States reached", icon: "coverage" },
  { value: "50+", label: "NGO partners", icon: "partners" },
  { value: "2-3 days", label: "Average delivery", icon: "delivery" },
  { value: "1,00,000+", label: "Kits delivered", icon: "kits" },
] as const;

type MetricIconName = (typeof metrics)[number]["icon"];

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

const services = [
  {
    number: "01",
    title: "Disaster relief supplies",
    description:
      "Food, hygiene, and shelter essentials prepared for fast, coordinated response when communities need them most.",
    link: "Explore relief support",
    href: "/disaster-relief-supplies",
  },
  {
    number: "02",
    title: "NGO procurement",
    description:
      "Thoughtful sourcing and quality-checked procurement, tailored to your program, people, and timeline.",
    link: "Plan your procurement",
    href: "/ngo-procurement",
  },
  {
    number: "03",
    title: "End-to-end logistics",
    description:
      "Reliable pan-India movement and last-mile delivery, from the first dispatch to the final handover.",
    link: "See how we deliver",
    href: "/logistics-distribution",
  },
];

const solutions = [
  {
    title: "Education & learning",
    description: "Learning tools that help young minds thrive.",
    image: "/images/education-kits.jpeg",
    alt: "Students taking part in a community learning program",
    items: "Learning kits · Stationery · Sports",
  },
  {
    title: "Hygiene & care",
    description: "Personal care essentials that support wellbeing and dignity.",
    image: "/images/livelihood-kits.jpeg",
    alt: "Personal hygiene essentials arranged for community distribution",
    items: "Hygiene kits · Menstrual care · Toiletries",
  },
  {
    title: "Food & ration kits",
    description: "Nutritious food essentials for relief and community programs.",
    image: "/images/ration-kits.jpeg",
    alt: "Ration staples prepared for a community food assistance kit",
    items: "Food kits · Monthly supplies · Essentials",
  },
  {
    title: "Disaster response",
    description: "Community-first support when urgent supplies are needed.",
    image: "/images/flood-relief-distribution.jpeg",
    alt: "Relief supplies at a community flood response program",
    items: "Flood relief · Emergency kits · On-ground support",
  },
];

const testimonials = [
  {
    quote:
      "Their speed, quality and commitment are truly commendable. Annapurna has been a reliable partner for our disaster relief programs.",
    name: "Goonj Foundation",
  },
  {
    quote:
      "Professional team with a strong logistics network. They understand our needs and deliver beyond expectations.",
    name: "Habitat for Humanity",
  },
  {
    quote:
      "Their relief distribution execution was timely and highly organized, helping us reach remote communities quickly.",
    name: "Care India",
  },
];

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
  const siteContent = await getSiteContent();

  return (
    <main className={styles.main} id="main-content">
      <section className={styles.hero} aria-labelledby="hero-title">
        <div className={styles.heroBackdrop} aria-hidden="true" />
        <div className={`${styles.container} ${styles.heroGrid}`}>
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}>
              <span className={styles.eyebrowMark} aria-hidden="true" />
              {siteContent.heroEyebrow}
            </p>
            <h1 id="hero-title">
              {siteContent.heroTitle}
              <span>{siteContent.heroTitleAccent}</span>
            </h1>
            <p className={styles.heroDescription}>
              {siteContent.heroDescription}
            </p>
            <div className={styles.heroActions}>
              <Link className={styles.primaryButton} href="#contact">
                Partner with us <ArrowIcon />
              </Link>
              <a
                className={styles.secondaryButton}
                href="mailto:annapurnaenterprises1965@gmail.com?subject=Request%20a%20quotation"
              >
                Request a quotation
              </a>
            </div>
            <div className={styles.heroFootnote}>
              <span className={styles.footnoteLine} aria-hidden="true" />
              <p>
                Built on care. Delivered with purpose.
                <span> Ready when your communities need us.</span>
              </p>
            </div>
          </div>

          <div className={styles.heroVisual}>
            <HeroSlider />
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
            <p className={styles.sectionEyebrow}>Partnerships with purpose</p>
            <h2 id="partners-title">Trusted by leading organizations</h2>
          </div>
          <PartnerLogoCarousel />
        </div>
      </section>

      <section className={styles.metrics} id="reach" aria-label="Our reach">
        <div className={`${styles.container} ${styles.metricGrid}`}>
          {metrics.map((metric, index) => (
            <div className={styles.metric} key={metric.label}>
              <span className={styles.metricIconBadge} aria-hidden="true">
                <MetricIcon name={metric.icon} />
              </span>
              <span className={styles.metricNumber}>{metric.value}</span>
              <span className={styles.metricLabel}>{metric.label}</span>
              {index < metrics.length - 1 && (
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
              <p className={styles.sectionEyebrow}>What we do</p>
              <h2 id="services-title">
                One partner.
                <span>Every step of the way.</span>
              </h2>
            </div>
            <p className={styles.sectionIntro}>
              We bring sourcing, supply, and on-ground delivery together so
              your team can stay focused on the people behind every program.
            </p>
          </div>

          <div className={styles.serviceGrid}>
            {services.map((service) => (
              <article className={styles.serviceCard} key={service.number}>
                <div className={styles.serviceTop}>
                  <span className={styles.serviceNumber}>{service.number}</span>
                  <span className={styles.serviceArrow} aria-hidden="true">
                    <ArrowIcon />
                  </span>
                </div>
                <h3>{service.title}</h3>
                <p>{service.description}</p>
                <Link className={styles.textLink} href={service.href}>
                  {service.link} <span aria-hidden="true">&rarr;</span>
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        className={`${styles.section} ${styles.solutionsSection}`}
        id="solutions"
        aria-labelledby="solutions-title"
      >
        <div className={styles.container}>
          <div className={styles.sectionHeading}>
            <div>
              <p className={styles.sectionEyebrow}>Our solutions</p>
              <h2 id="solutions-title">
                Essential support,
                <span>thoughtfully delivered.</span>
              </h2>
            </div>
            <p className={styles.sectionIntro}>
              Quality essentials for the causes and communities you serve.
              Every solution is shaped around your program&apos;s needs.
            </p>
          </div>

          <div className={styles.solutionGrid}>
            {solutions.map((solution, index) => (
              <article
                className={styles.solutionCard}
                key={solution.title}
              >
                <div className={styles.solutionImage}>
                  <Image
                    src={solution.image}
                    alt={solution.alt}
                    fill
                    sizes="(max-width: 620px) 100vw, (max-width: 1000px) 50vw, 25vw"
                  />
                  <span className={styles.solutionIndex}>
                    0{index + 1} <span aria-hidden="true">/</span> 04
                  </span>
                </div>
                <div className={styles.solutionBody}>
                  <h3>{solution.title}</h3>
                  <p>{solution.description}</p>
                  <span>{solution.items}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        className={styles.aboutSection}
        id="about"
        aria-labelledby="about-title"
      >
        <div className={`${styles.container} ${styles.aboutGrid}`}>
          <div className={styles.aboutCopy}>
            <p className={styles.sectionEyebrow}>Why Annapurna</p>
            <h2 id="about-title">
              Good intentions deserve
              <span>great execution.</span>
            </h2>
            <p className={styles.aboutIntro}>
              In moments that matter, dependable delivery makes all the
              difference. We combine a nationwide network with a hands-on,
              community-first approach.
            </p>
            <ul className={styles.promiseList}>
              <li>
                <span aria-hidden="true">01</span>
                Nationwide network and strong infrastructure
              </li>
              <li>
                <span aria-hidden="true">02</span>
                Fast delivery, with an average of 2-3 days
              </li>
              <li>
                <span aria-hidden="true">03</span>
                Quality products at competitive prices
              </li>
              <li>
                <span aria-hidden="true">04</span>
                An experienced, dedicated on-ground team
              </li>
            </ul>
          </div>

          <div className={styles.impactFeature} id="impact">
            <div className={styles.impactImage}>
              <Image
                src="/images/solution-for-every-need.png"
                alt="Community programs supporting food security, health, livelihoods, and education across India"
                fill
                sizes="(max-width: 900px) 100vw, 45vw"
              />
              <div className={styles.impactImageShade} />
              <span className={styles.impactBadge}>Impact / India</span>
            </div>
            <div className={styles.impactCaption}>
              <div>
                <p>Local action. Lasting change.</p>
                <h3>Impact across India</h3>
              </div>
              <Link
                href="/impact"
                aria-label="Explore Annapurna Enterprises impact stories"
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
            <p className={styles.sectionEyebrow}>For CSR &amp; NGO partners</p>
            <h2 id="csr-title">
              From the first conversation
              <span>to lasting change.</span>
            </h2>
            <p>
              A collaborative, end-to-end approach to bringing your community
              program to life.
            </p>
            <Link className={styles.csrButton} href="/csr-collaboration">
              Discuss your project <ArrowIcon />
            </Link>
          </div>
          <ol className={styles.csrSteps}>
            <li>
              <span>01</span>
              <strong>Need assessment</strong>
            </li>
            <li>
              <span>02</span>
              <strong>Thoughtful procurement</strong>
            </li>
            <li>
              <span>03</span>
              <strong>On-ground execution</strong>
            </li>
            <li>
              <span>04</span>
              <strong>Impact reporting</strong>
            </li>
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
                <p className={styles.sectionEyebrow}>Our presence</p>
                <h2 id="presence-title">
                  Close to communities.
                  <span>Connected across India.</span>
                </h2>
              </div>
              <div className={styles.presenceStat}>
                <strong>6</strong>
                <span>office locations</span>
              </div>
            </div>
            <IndiaPresenceMap />
          </article>

          <article
            className={styles.testimonialPanel}
            aria-labelledby="testimonials-title"
          >
            <div className={styles.voiceHeading}>
              <p className={styles.voiceEyebrow}>Partner voices</p>
              <h2 id="testimonials-title">
                Trusted collaborations across disaster relief and CSR.
              </h2>
            </div>
            <TestimonialCarousel testimonials={testimonials} />
          </article>
        </div>
      </section>

      <section
        className={styles.contactSection}
        id="contact"
        aria-labelledby="contact-title"
      >
        <div className={`${styles.container} ${styles.contactInner}`}>
          <p className={styles.contactEyebrow}>Your mission, moving forward</p>
          <h2 id="contact-title">
            Let&apos;s deliver
            <span>something meaningful.</span>
          </h2>
          <p>
            Tell us what your community needs. We&apos;ll help you plan the
            next step.
          </p>
          <Link
            className={styles.contactButton}
            href="/contact"
          >
            Let&apos;s talk <ArrowIcon />
          </Link>
        </div>
      </section>
    </main>
  );
}

export default function HomePage() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          "@id": `${SITE_URL}/#webpage`,
          url: SITE_URL,
          name: HOME_TITLE,
          description: HOME_DESCRIPTION,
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
