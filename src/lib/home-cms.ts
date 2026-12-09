import "server-only";
import { Prisma } from "@prisma/client";
import { cacheLife, cacheTag } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { defaultSiteContent, getSiteContent } from "@/lib/site-content";

const localAssetPath = z.string().trim().min(1).max(500).refine(
  (value) => value.startsWith("/") && !value.startsWith("//"),
  "Images must use a site-local path.",
);

const safeHref = z.string().trim().min(1).max(500).refine(
  (value) =>
    (value.startsWith("/") && !value.startsWith("//")) ||
    /^(https?:\/\/|mailto:|tel:)/i.test(value),
  "Links must be relative paths or use http, https, mailto, or tel.",
);

const text = (maximum: number) => z.string().trim().min(1).max(maximum);

export const homeCmsSchema = z.object({
  seo: z.object({
    title: text(180),
    description: text(320),
  }).strict(),
  hero: z.object({
    eyebrow: text(120),
    title: text(180),
    accent: text(180),
    description: text(500),
    footnote: text(220),
    footnoteAccent: text(160),
    primaryAction: z.object({
      label: text(120),
      href: safeHref,
    }).strict(),
    secondaryAction: z.object({
      label: text(120),
      href: safeHref,
    }).strict(),
  }).strict(),
  slides: z.array(z.object({
    image: localAssetPath,
    alt: z.string().trim().max(300),
    category: text(120),
    title: text(180),
  }).strict()).min(1).max(8),
  partners: z.object({
    eyebrow: text(120),
    title: text(180),
  }).strict(),
  metrics: z.array(z.object({
    value: text(80),
    label: text(120),
  }).strict()).min(1).max(4),
  services: z.object({
    eyebrow: text(120),
    title: text(180),
    accent: text(180),
    intro: text(600),
    linkLabel: text(120),
    linkHref: safeHref,
  }).strict(),
  products: z.object({
    eyebrow: text(120),
    title: text(180),
    accent: text(180),
    intro: text(600),
    linkLabel: text(120),
    linkHref: safeHref,
  }).strict(),
  about: z.object({
    eyebrow: text(120),
    title: text(180),
    accent: text(180),
    intro: text(1000),
    promises: z.array(text(220)).min(1).max(8),
    imageEyebrow: text(160),
    imageBadge: text(120),
    imageTitle: text(180),
    imageLinkLabel: text(120),
  }).strict(),
  csr: z.object({
    eyebrow: text(120),
    title: text(180),
    accent: text(180),
    description: text(600),
    buttonLabel: text(120),
    buttonHref: safeHref,
    steps: z.array(z.object({
      number: text(12),
      title: text(160),
    }).strict()).min(1).max(8),
  }).strict(),
  presence: z.object({
    eyebrow: text(120),
    title: text(180),
    accent: text(180),
    officeCount: text(12),
    officeLabel: text(120),
    testimonialEyebrow: text(120),
    testimonialTitle: text(240),
    testimonials: z.array(z.object({
      quote: text(1000),
      name: text(120),
    }).strict()).min(1).max(12),
  }).strict(),
  contact: z.object({
    eyebrow: text(120),
    title: text(180),
    accent: text(180),
    description: text(600),
    buttonLabel: text(120),
    href: safeHref,
  }).strict(),
}).strict();

export type HomeCmsContent = z.infer<typeof homeCmsSchema>;

export const defaultHomeCmsContent: HomeCmsContent = {
  seo: {
    title: "Empowering NGOs with Fast & Reliable Supply",
    description:
      "Annapurna Enterprises delivers relief supplies, NGO procurement, and CSR program support across India.",
  },
  hero: {
    eyebrow: defaultSiteContent.heroEyebrow,
    title: defaultSiteContent.heroTitle,
    accent: defaultSiteContent.heroTitleAccent,
    description: defaultSiteContent.heroDescription,
    footnote: "Built on care. Delivered with purpose.",
    footnoteAccent: "Ready when your communities need us.",
    primaryAction: { label: "Partner with us", href: "#contact" },
    secondaryAction: {
      label: "Request a quotation",
      href: "mailto:annapurnaenterprises1965@gmail.com?subject=Request%20a%20quotation",
    },
  },
  slides: [
    {
      image: "/images/education-kits-jpeg.webp",
      alt: "Students gathered around a learning display in a community classroom",
      category: "Education & community",
      title: "A brighter start begins with access.",
    },
    {
      image: "/images/home-hero-relief-ration-kits.webp",
      alt: "Food ration supplies prepared for community relief programs",
      category: "Relief essentials",
      title: "The right essentials, ready to move.",
    },
    {
      image: "/images/solar-products.webp",
      alt: "Solar panels and solar-powered products ready for distribution",
      category: "Solar & livelihoods",
      title: "Powering opportunity, sustainably.",
    },
    {
      image: "/images/home-hero-school-meal-distribution.webp",
      alt: "Schoolchildren receiving fruit during a community meal distribution",
      category: "Nutrition & wellbeing",
      title: "Nourishment that reaches children at school.",
    },
    {
      image: "/images/home-hero-hygiene-essentials.webp",
      alt: "Hygiene and personal-care supplies prepared for a community program",
      category: "Care & essentials",
      title: "Everyday essentials, delivered with care.",
    },
  ],
  partners: {
    eyebrow: "Partnerships with purpose",
    title: "Trusted by leading organizations",
  },
  metrics: [
    { value: "22+", label: "States reached" },
    { value: "50+", label: "NGO partners" },
    { value: "2–3 days", label: "Average delivery" },
    { value: "1,00,000+", label: "Kits delivered" },
  ],
  services: {
    eyebrow: "What we do",
    title: "Capabilities to keep",
    accent: "programmes moving.",
    intro:
      "Explore emergency response, procurement, logistics, and solar sourcing. CSR programme delivery has its own dedicated page.",
    linkLabel: "See all services",
    linkHref: "/services",
  },
  products: {
    eyebrow: "Products & kits",
    title: "Essential supplies",
    accent: "for community programmes.",
    intro:
      "Browse the product range, with tailored quantities and kits available for your programme.",
    linkLabel: "Browse all products & kits",
    linkHref: "/products",
  },
  about: {
    eyebrow: "Why Annapurna",
    title: "Good intentions deserve",
    accent: "great execution.",
    intro:
      "In moments that matter, dependable delivery makes all the difference. We combine a nationwide network with a hands-on, community-first approach.",
    promises: [
      "Nationwide network and strong infrastructure",
      "Flexible supply mixes for different programme needs",
      "Coordinated sourcing through last-mile delivery",
      "An experienced, dedicated on-ground team",
    ],
    imageEyebrow: "Local action. Lasting change.",
    imageBadge: "Impact / India",
    imageTitle: "Impact across India",
    imageLinkLabel: "Explore Annapurna Enterprises impact stories",
  },
  csr: {
    eyebrow: "For CSR & NGO partners",
    title: "From the first conversation",
    accent: "to lasting change.",
    description:
      "A collaborative, end-to-end approach to bringing your community program to life.",
    buttonLabel: "Discuss your project",
    buttonHref: "/csr-collaboration",
    steps: [
      { number: "01", title: "Listen & define" },
      { number: "02", title: "Co-design" },
      { number: "03", title: "Deliver together" },
      { number: "04", title: "Review & report" },
    ],
  },
  presence: {
    eyebrow: "Our presence",
    title: "Close to communities.",
    accent: "Connected across India.",
    officeCount: "6",
    officeLabel: "office locations",
    testimonialEyebrow: "Partner voices",
    testimonialTitle:
      "Trusted collaborations across disaster relief and CSR.",
    testimonials: [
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
    ],
  },
  contact: {
    eyebrow: "Your mission, moving forward",
    title: "Let's deliver",
    accent: "something meaningful.",
    description:
      "Tell us what your community needs. We'll help you plan the next step.",
    buttonLabel: "Let's talk",
    href: "/contact",
  },
};

function isCmsTableUnavailable(error: unknown) {
  return (
    error instanceof Prisma.PrismaClientInitializationError ||
    (error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2021")
  );
}

async function getCachedHomeCmsContent(): Promise<HomeCmsContent> {
  "use cache";
  cacheLife("hours");
  cacheTag("homepage:content");

  try {
    const document = await prisma.cmsDocument.findUnique({
      where: { key: "homepage:content" },
      select: { content: true },
    });
    if (document) {
      const parsed = homeCmsSchema.safeParse(document.content);
      if (parsed.success) {
        return parsed.data;
      }
      console.error(
        "Homepage CMS content failed validation; the built-in content is being served.",
        parsed.error.issues,
      );
    }
  } catch (error) {
    if (!isCmsTableUnavailable(error)) {
      throw error;
    }
    console.error(
      "Homepage CMS content could not be loaded; the built-in content is being served.",
      error instanceof Error ? error.message : "Unknown error",
    );
  }

  const legacyContent = await getSiteContent();
  return {
    ...defaultHomeCmsContent,
    hero: {
      ...defaultHomeCmsContent.hero,
      eyebrow: legacyContent.heroEyebrow,
      title: legacyContent.heroTitle,
      accent: legacyContent.heroTitleAccent,
      description: legacyContent.heroDescription,
    },
  };
}

export async function getHomeCmsContent() {
  return getCachedHomeCmsContent();
}

export async function getHomeCmsContentForAdmin() {
  const document = await prisma.cmsDocument.findUnique({
    where: { key: "homepage:content" },
    select: {
      content: true,
      draftContent: true,
      updatedAt: true,
      revisions: {
        orderBy: { createdAt: "desc" },
        take: 10,
        select: { id: true, createdAt: true },
      },
    },
  });
  const parsed = document
    ? homeCmsSchema.safeParse(document.content)
    : undefined;
  const parsedDraft =
    document?.draftContent == null
      ? undefined
      : homeCmsSchema.safeParse(document.draftContent);

  if (document && parsed?.success) {
    return {
      content: parsed.data,
      draftContent: parsedDraft?.success ? parsedDraft.data : null,
      updatedAt: document.updatedAt,
      customized: true,
      revisions: document.revisions,
    };
  }

  const legacyContent = await getSiteContent();
  return {
    content: {
      ...defaultHomeCmsContent,
      hero: {
        ...defaultHomeCmsContent.hero,
        eyebrow: legacyContent.heroEyebrow,
        title: legacyContent.heroTitle,
        accent: legacyContent.heroTitleAccent,
        description: legacyContent.heroDescription,
      },
    },
    draftContent: parsedDraft?.success ? parsedDraft.data : null,
    updatedAt: null,
    customized: false,
    revisions: document?.revisions ?? [],
  };
}

export function toHomeCmsJson(value: HomeCmsContent): Prisma.InputJsonValue {
  return JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;
}
