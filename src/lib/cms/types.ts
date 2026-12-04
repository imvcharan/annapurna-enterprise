export interface CmsImage {
  url: string;
  alt: string;
}

export interface CmsService {
  slug: string;
  title: string;
  summary: string;
  image?: CmsImage;
}

export interface CmsProductGroup {
  slug: string;
  title: string;
  summary: string;
  items: string[];
  image?: CmsImage;
}

export interface CmsImpactStory {
  slug: string;
  title: string;
  summary: string;
  image?: CmsImage;
}

export interface CmsTestimonial {
  quote: string;
  organization: string;
}

export interface HomePageContent {
  hero: {
    eyebrow: string;
    title: string;
    description: string;
    image?: CmsImage;
  };
  services: CmsService[];
  productGroups: CmsProductGroup[];
  impactStory?: CmsImpactStory;
  testimonials: CmsTestimonial[];
}
