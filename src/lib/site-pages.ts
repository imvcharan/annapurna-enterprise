export type PageCard = {
  title: string;
  description: string;
  image?: string;
  video?: string;
  alt?: string;
  label?: string;
  number?: string;
  id?: string;
  href?: string;
  linkLabel?: string;
  quoteHref?: string;
  bullets?: string[];
};

export type PageSection =
  | {
      type: "cards";
      eyebrow: string;
      title: string;
      intro?: string;
      cards: PageCard[];
      columns?: 2 | 3 | 4;
      cardLayout?: "image-overlay";
      tone?: "light" | "dark" | "sage";
    }
  | {
      type: "stats";
      eyebrow?: string;
      title?: string;
      items: { value: string; label: string; detail?: string }[];
    }
  | {
      type: "steps";
      eyebrow: string;
      title: string;
      intro?: string;
      items: { number: string; title: string; description: string }[];
    }
  | {
      type: "story";
      eyebrow: string;
      title: string;
      paragraphs: string[];
      image: string;
      alt: string;
      video?: string;
      bullets?: string[];
      reverse?: boolean;
    }
  | {
      type: "partners";
      eyebrow: string;
      title: string;
      intro: string;
    }
  | {
      type: "article";
      date?: string;
      paragraphs: string[];
      sections: {
        title: string;
        paragraphs?: string[];
        bullets?: string[];
      }[];
    }
  | {
      type: "contact";
    }
  | {
      type: "cta";
      eyebrow: string;
      title: string;
      description: string;
      action: string;
      href: string;
    };

export type SitePage = {
  heroVariant?: "centered";
  title: string;
  accent: string;
  eyebrow: string;
  description: string;
  image: string;
  imageAlt: string;
  imageLabel: string;
  primaryAction: { label: string; href: string };
  secondaryAction?: { label: string; href: string };
  sections: PageSection[];
  seo?: {
    title?: string;
    description?: string;
    noIndex?: boolean;
  };
};

export const averageDeliveryTime = "2–3 days";

export const serviceCards: (PageCard & {
  number: string;
  id: string;
})[] = [
  {
    number: "01",
    title: "Disaster relief solutions",
    description:
      "Immediate relief materials including food kits, hygiene kits, shelter kits, and emergency supplies.",
    image: "/images/disaster-relief-solutions-service.webp",
    alt: "Team members preparing emergency food kits for disaster relief",
    label: "Rapid response",
    id: "disaster-relief",
  },
  {
    number: "02",
    title: "NGO procurement solutions",
    description:
      "End-to-end procurement of quality products tailored to NGO needs, with bulk discounts and flexible terms.",
    image: "/images/ngo-procurement-service.webp",
    alt: "NGO procurement and relief supplies arranged in ready-to-distribute kits",
    label: "Program-ready sourcing",
    id: "ngo-procurement",
  },
  {
    number: "03",
    title: "Logistics & distribution",
    description:
      "Efficient pan-India logistics, last-mile delivery, real-time tracking, and reliable courier partners.",
    image: "/images/logistics-distribution-service.webp",
    alt: "Emergency relief truck being prepared for night-time distribution",
    label: "Last-mile delivery",
    id: "logistics-distribution",
  },
  {
    number: "04",
    title: "CSR support",
    description:
      "Plan and coordinate community programmes with local partners, from implementation through progress reporting.",
    image: "/images/csr-support-service.webp",
    alt: "Team members preparing essential supply kits for a community program",
    label: "From plan to impact",
    id: "csr-support",
  },
  {
    number: "05",
    title: "Solar & sustainable energy solutions",
    description:
      "Coordinate sourcing and delivery of solar lights and other sustainable-energy products for community initiatives.",
    image: "/images/solar-sustainable-energy-service.webp",
    alt: "Rooftop solar panel installation in Kothapalli, Tamil Nadu",
    label: "Community energy",
    id: "solar-energy-solutions",
  },
  {
    number: "06",
    title: "Food & Emergency Meal Distribution",
    description:
      "Coordinate food-kit delivery and emergency meals for communities, from sourcing and preparation through last-mile distribution.",
    image: "/images/food-emergency-meal-distribution.jpeg",
    alt: "Emergency food and essential supplies prepared for community distribution",
    label: "Food security",
    id: "food-emergency-meal-distribution",
  },
];

export const productCards: (PageCard & {
  id: string;
  image: string;
  alt: string;
  label: string;
})[] = [
  {
    title: "Education kits",
    description: "Smart TVs, stationery, and sports kits for learning programs.",
    image: "/images/educational-kits.webp",
    alt: "School backpack, stationery, and supplies arranged for a student",
    label: "Learn & grow",
    id: "education-kits",
    quoteHref: "/contact#contact-form",
  },
  {
    title: "Food & ration supplies",
    description:
      "Food staples and recurring ration supplies for community programmes.",
    image: "/images/ration-kits.webp",
    alt: "Food staples arranged for a community ration programme",
    label: "Food security",
    id: "food-ration-supplies",
    quoteHref: "/contact#contact-form",
  },
  {
    title: "Livelihood kits",
    description:
      "Programme-ready supplies for skills development and livelihood initiatives.",
    image: "/images/livelihood-kits-jpg.webp",
    alt: "Livelihood supplies prepared for a community programme",
    label: "Skills & livelihoods",
    id: "livelihood-kits",
    quoteHref: "/contact#contact-form",
  },
  {
    title: "Medical supplies",
    description: "Medical equipment and surgical kits for relief operations.",
    image: "/images/medical-supply-card.webp",
    alt: "Medical supplies and healthcare essentials ready for distribution",
    label: "Health & care",
    id: "medical-supplies",
    quoteHref: "/contact#contact-form",
  },
  {
    title: "Disaster relief kits",
    description: "Food, hygiene, and shelter essentials for emergencies.",
    image: "/images/disaster-relief-service.jpeg",
    alt: "Disaster relief grocery kits ready for distribution in Bounsi, Bihar",
    label: "Ready for response",
    id: "disaster-relief-kits",
    quoteHref: "/contact#contact-form",
  },
  {
    title: "Solar products",
    description: "Solar street lights, lamps, and torches.",
    image: "/images/solar-products-card.webp",
    alt: "Solar products for community lighting and sustainable energy",
    label: "Sustainable energy",
    id: "solar-products",
    quoteHref: "/contact#contact-form",
  },
  {
    title: "Shelter kits",
    description: "Tents, tarpaulins, rope, and blankets for emergency shelter.",
    image: "/images/shelter-kits-card.webp",
    alt: "Annapurna Enterprises shelter kit with tarpaulin, rope, and tools",
    label: "Safe shelter",
    id: "shelter-kits",
    quoteHref: "/contact#contact-form",
  },
];

export const csrSteps = [
  {
    number: "01",
    title: "Listen & define",
    description:
      "Understand community priorities, geography, timelines, and intended outcomes.",
  },
  {
    number: "02",
    title: "Co-design",
    description:
      "Build a practical plan with clear responsibilities, partners, and milestones.",
  },
  {
    number: "03",
    title: "Deliver together",
    description:
      "Coordinate implementation with local NGOs and community teams.",
  },
  {
    number: "04",
    title: "Review & report",
    description:
      "Share progress, learnings, and outcome updates with your team and stakeholders.",
  },
];

const floodReliefArticle: Extract<PageSection, { type: "article" }> = {
  type: "article",
  date: "June 22, 2026",
  paragraphs: [
    "Annapurna Enterprises works to deliver measurable impact through timely action, efficient logistics, and community-focused solutions. The Assam flood response reflects that commitment.",
    "Severe flooding left families in need of food, clean water, and essential supplies. Annapurna mobilized its logistics network and delivered emergency relief kits—including food packets, drinking water, and hygiene essentials—within 48 hours.",
  ],
  sections: [
    {
      title: "The challenge",
      paragraphs: [
        "Flooding disrupted access to basic necessities for families across affected and remote regions. Coordinated procurement and fast movement of supplies were critical.",
      ],
    },
    {
      title: "The response",
      paragraphs: [
        "The team coordinated essential supplies and delivery so partner organizations could focus on reaching communities quickly.",
      ],
      bullets: [
        "Supported 5,000+ beneficiaries",
        "Delivered emergency kits within 48 hours",
        "Reached affected and remote regions",
      ],
    },
    {
      title: "Supply-chain support for NGOs",
      paragraphs: [
        "Annapurna also supported NGO partners with warehousing, packaging, and last-mile delivery to help reduce delays in distributing essential resources.",
      ],
      bullets: [
        "Improved delivery speed by 40%",
        "Supported multiple NGO partners",
        "Enabled timely distribution of essential resources",
      ],
    },
    {
      title: "Our commitment",
      paragraphs: [
        "Every project is guided by speed, reliability, and social responsibility—with the goal of creating meaningful, measurable change.",
      ],
    },
  ],
};

const productsPage: SitePage = {
  title: "Quality essentials",
  accent: "for every cause.",
  eyebrow: "Our products & kits",
  description:
    "Browse the tangible supplies and kits our team can source for education, food security, health, livelihoods, emergency response, and sustainable energy programmes.",
  image: "/images/products-hero-warehouse.webp",
  imageAlt: "Warehouse stocked with emergency food supplies for distribution",
  imageLabel: "Essentials for every program",
  primaryAction: { label: "Contact our team", href: "/contact" },
  secondaryAction: { label: "Explore our services", href: "/services" },
  sections: [
    {
      type: "cards",
      eyebrow: "Explore the range",
      title: "Built around real program needs.",
      intro:
        "Choose a category to start planning. Quantities and kit contents can be tailored to your institution or initiative.",
      cards: productCards,
      columns: 3,
    },
    {
      type: "story",
      eyebrow: "Bulk ordering",
      title: "The right mix. The right quantity.",
      paragraphs: [
        "Plan quantities and product combinations around your programme. For sourcing, supplier coordination, or end-to-end procurement, explore our NGO procurement service.",
      ],
      image: "/images/ration-kits.webp",
      video: "/videos/product-bulk-ordering-20260818-h264.mp4",
      alt: "Food essentials arranged for a community support kit",
      bullets: [
        "Programme-specific quantities",
        "Combined product categories",
        "Custom kit contents",
      ],
    },
  ],
};

export const sitePages: Record<string, SitePage> = {
  services: {
    title: "Services built",
    accent: "around your work.",
    eyebrow: "Our services",
    description:
      "Choose the capability you need: emergency response, procurement, logistics, CSR programme support, or coordinated solar-product sourcing.",
    image: "/images/services-hero-community.webp",
    imageAlt: "Community team preparing emergency food supplies for distribution",
    imageLabel: "Built for the moment that matters",
    primaryAction: {
      label: "Contact our team",
      href: "/contact",
    },
    secondaryAction: {
      label: "Browse products & kits",
      href: "/products",
    },
    sections: [
      {
        type: "cards",
        eyebrow: "How we support your work",
        title: "Clear capabilities. One place to start.",
        intro:
          "Explore our delivery capabilities. Browse tangible supplies separately in Products & kits.",
        cards: serviceCards,
        columns: 3,
      },
      {
        type: "cta",
        eyebrow: "Need a combination of services?",
        title: "Start with your programme requirements.",
        description:
          "Tell us your goals, quantities, locations, and timeline. We’ll help identify the right capabilities and next steps.",
        action: "Discuss your requirements",
        href: "/contact",
      },
    ],
  },
  "about-us": {
    title: "Driving impact.",
    accent: "Delivering hope.",
    eyebrow: "About Annapurna",
    description:
      "Annapurna Enterprises supports communities across India through education, livelihood development, and crisis response.",
    image: "/images/annapurna-about-hero.webp",
    imageAlt: "Annapurna Enterprises team member at the organization entrance",
    imageLabel: "Committed to social impact",
    primaryAction: { label: "Work with us", href: "/contact" },
    secondaryAction: { label: "See our impact", href: "/impact" },
    sections: [
      {
        type: "story",
        eyebrow: "Who we are",
        title: "Good intentions deserve great execution.",
        paragraphs: [
          "Our teams work to deliver essential supplies and partner with NGOs to support lasting community transformation.",
          "We bring procurement, logistics, and practical program support together—helping organizations turn their commitments into action.",
        ],
        image: "/images/about-who-we-are.webp",
        alt: "Annapurna Enterprises team member with students during a community program",
        bullets: [
          "Fast, reliable delivery across remote regions",
          "Tailored packages for NGOs, CSR teams, and relief efforts",
          "Partnerships with verified suppliers",
        ],
      },
      {
        type: "cards",
        eyebrow: "What guides us",
        title: "Purpose in every partnership.",
        cards: [
          {
            title: "Our mission",
            description:
              "Enable impactful social initiatives by delivering essential supplies quickly, affordably, and efficiently across India.",
            label: "01 / Mission",
          },
          {
            title: "Our vision",
            description:
              "Become India's most trusted partner for NGO supply chain and CSR execution.",
            label: "02 / Vision",
          },
          {
            title: "Our values",
            description:
              "Integrity, transparency, compassion, and commitment to impact.",
            label: "03 / Values",
          },
        ],
        columns: 3,
      },
    ],
  },
  partners: {
    title: "United towards",
    accent: "social impact.",
    eyebrow: "Our partners",
    description:
      "We work with NGOs, corporate partners, and organizations committed to creating lasting social change.",
    image: "/images/partners-hero-flood-relief-kits.webp",
    imageAlt: "Food and ration essentials arranged for flood relief distribution",
    imageLabel: "A growing network of partners",
    primaryAction: { label: "Become a partner", href: "/contact" },
    secondaryAction: {
      label: "Explore CSR collaboration",
      href: "/csr-collaboration",
    },
    sections: [
      {
        type: "partners",
        eyebrow: "In good company",
        title: "Trusted by leading organizations.",
        intro:
          "A growing network of partners helps bring essential programs and supplies to communities.",
      },
      {
        type: "cards",
        eyebrow: "Ways to work together",
        title: "Different strengths. Shared purpose.",
        cards: [
          {
            title: "NGO partnerships",
            description:
              "Program implementation, supply-chain support, and impact measurement.",
            bullets: ["Supply & logistics", "Program execution", "Impact measurement"],
            label: "01",
          },
          {
            title: "Corporate CSR",
            description:
              "CSR initiatives shaped around business values and community needs.",
            bullets: ["CSR strategy", "Program design", "Impact reporting"],
            label: "02",
          },
          {
            title: "Distribution partners",
            description:
              "Extend your program's reach through coordinated logistics.",
            bullets: ["Pan-India logistics", "Last-mile delivery", "Tracking"],
            label: "03",
          },
          {
            title: "Supplier partners",
            description:
              "Supply quality products for a broad network of NGO partners.",
            bullets: ["Bulk orders", "Flexible terms", "Market access"],
            label: "04",
          },
          {
            title: "Individual supporters",
            description:
              "Support programs and initiatives through volunteering, donations, or advocacy.",
            bullets: ["Volunteering", "Donations", "Advocacy"],
            label: "05",
          },
          {
            title: "Strategic partners",
            description:
              "Collaborate on long-term initiatives, research, and innovation.",
            bullets: ["Research", "Innovation", "Long-term vision"],
            label: "06",
          },
        ],
        columns: 3,
      },
      {
        type: "cards",
        eyebrow: "Why partner with us",
        title: "A network built around action.",
        cards: [
          {
            title: "Trusted network",
            description:
              "Connect with NGO partners and mission-aligned organizations.",
          },
          {
            title: "Impact tracking",
            description:
              "Transparent measurement and reporting of program outcomes.",
          },
          {
            title: "Rapid deployment",
            description:
              "Coordinated response and execution across India.",
          },
        ],
        columns: 3,
        tone: "sage",
      },
    ],
  },
  products: productsPage,
  impact: {
    title: "Transforming lives",
    accent: "across India.",
    eyebrow: "Impact stories",
    description:
      "Explore field stories and results across disaster response, education, healthcare, livelihoods, and environmental programmes.",
    image: "/images/impact-hero-food-supplies.webp",
    imageAlt: "Bagged food staples prepared for community relief distribution",
    imageLabel: "Timely action. Measurable impact.",
    primaryAction: { label: "Read a case study", href: "/impact-story/flood-relief-assam" },
    secondaryAction: {
      label: "Explore CSR programmes",
      href: "/csr-collaboration",
    },
    sections: [
      {
        type: "cards",
        eyebrow: "Stories from the field",
        title: "Real work. Real communities.",
        cards: [
          {
            title: "Flood relief in Assam",
            description:
              "Delivered 5,000+ relief kits within 48 hours during the Assam floods.",
            image: "/images/flood-relief-assam-ration-kits.webp",
            video: "/videos/flood-relief-assam.mp4",
            alt: "Flood relief ration kit with flour, oil, grains, pulses, and spices",
            label: "Disaster relief · June 2026",
            href: "/impact-story/flood-relief-assam",
          },
          {
            title: "Education support in Rajasthan",
            description:
              "Provided smart TVs and stationery kits to 20+ schools, impacting over 2,000 students.",
            image: "/images/education-kits-jpeg.webp",
            video: "/videos/education-support-rajasthan.mp4",
            alt: "Students participating in a learning program",
            label: "Education · May 2026",
          },
          {
            title: "Livelihood support in Tamil Nadu",
            description:
              "Distributed monthly ration kits and hygiene supplies to 500+ families.",
            image: "/images/ration-kits.webp",
            video: "/videos/livelihood-tamil-nadu.mp4",
            alt: "Ration essentials arranged for distribution",
            label: "Livelihood · April 2026",
          },
        ],
        columns: 3,
      },
      {
        type: "stats",
        eyebrow: "Results from featured programmes",
        items: [
          {
            value: "5,000+",
            label: "People supported",
            detail: "Flood relief · Assam",
          },
          {
            value: "48 hours",
            label: "Response time",
            detail: "Flood relief · Assam",
          },
          {
            value: "20+",
            label: "Schools supported",
            detail: "Education · Rajasthan",
          },
          {
            value: "500+",
            label: "Families supported",
            detail: "Livelihood · Tamil Nadu",
          },
        ],
      },
      {
        type: "cards",
        eyebrow: "Community impact areas",
        title: "The priorities behind our field work.",
        intro:
          "These themes describe the community outcomes in our work. Products and delivery capabilities are covered separately on their dedicated pages.",
        cards: [
          {
            title: "Disaster relief",
            description: "Emergency response and essential materials.",
            image: "/images/disaster-relief.webp",
            alt: "Disaster relief grocery kit displayed on a delivery truck in Bounsi, Bihar",
            label: "Crisis response",
          },
          {
            title: "Education",
            description:
              "Educational support and skill development for underserved communities.",
            image: "/images/impact-education-classroom.webp",
            alt: "A trainer teaching students in a classroom during an education programme",
            label: "Learning",
          },
          {
            title: "Healthcare",
            description:
              "Medical camps and healthcare access for rural and remote areas.",
            image: "/images/healthcare.webp",
            alt: "N95 respirator masks and protective face masks",
            label: "Health & wellbeing",
          },
          {
            title: "Livelihood",
            description:
              "Skills training and employment opportunities for economic empowerment.",
            image: "/images/impact-livelihood-training.webp",
            alt: "Women taking part in a handicraft and vocational skills training programme",
            label: "Skills & livelihoods",
          },
          {
            title: "Environment",
            description:
              "Sustainability initiatives and environmental conservation.",
            image: "/images/environment.webp",
            alt: "Community members planting saplings at an outdoor restoration site",
            label: "Sustainability",
          },
          {
            title: "Solar & clean energy",
            description:
              "Solar lighting and clean-energy solutions that support communities with limited access to reliable power.",
            image: "/images/solar-sustainable-energy-service.webp",
            alt: "Rooftop solar panel installation in Kothapalli, Tamil Nadu",
            label: "Renewable energy",
          },
        ],
        columns: 3,
        cardLayout: "image-overlay",
      },
    ],
  },
  "csr-collaboration": {
    title: "Make purpose",
    accent: "visible in communities.",
    eyebrow: "CSR collaboration",
    description:
      "Work with local NGOs and community organizations to plan, deliver, and measure programmes based on local priorities. Clear roles, agreed outcomes, and progress reporting keep each initiative accountable.",
    image: "/images/csr-collaboration-hero.webp",
    imageAlt: "CSR team member meeting with a community partner at home",
    imageLabel: "Co-create · Deliver · Measure",
    primaryAction: { label: "Build a CSR programme", href: "/contact" },
    secondaryAction: { label: "Explore our impact", href: "/impact" },
    sections: [
      {
        type: "steps",
        eyebrow: "Programme delivery",
        title: "From community need to accountable action.",
        intro:
          "We align goals, responsibilities, delivery partners, and reporting before a programme begins.",
        items: csrSteps,
      },
      {
        type: "cards",
        eyebrow: "Partnership themes",
        title: "Focused themes. Lasting community value.",
        intro:
          "Focused themes where our collaborations deliver the most value.",
        cards: [
          {
            title: "Health & Wellness",
            description:
              "Health camps, community screenings, and wellness programmes designed for lasting care.",
            image: "/images/healthcare.webp",
            alt: "N95 respirator masks and protective face masks",
            label: "Community wellbeing",
          },
          {
            title: "Education & Skills",
            description:
              "Scholarships, digital learning, and livelihood training that empower future generations.",
            image: "/images/impact-education-classroom.webp",
            alt: "A trainer teaching students in a classroom during an education programme",
            label: "Learning",
          },
          {
            title: "Environment & Conservation",
            description:
              "Sustainability projects, tree planting, and eco-solutions to protect people and planet.",
            image: "/images/environment.webp",
            alt: "Community members planting saplings at an outdoor restoration site",
            label: "Sustainability",
          },
          {
            title: "Economic Empowerment",
            description:
              "Income support, market access, and entrepreneurship programmes that build economic resilience.",
            image: "/images/impact-livelihood-training.webp",
            alt: "Women taking part in a handicraft and vocational skills training programme",
            label: "Livelihoods",
          },
        ],
        columns: 4,
        cardLayout: "image-overlay",
      },
      {
        type: "partners",
        eyebrow: "Stronger through partnership",
        title: "Local insight. Shared purpose. Wider reach.",
        intro:
          "We work with NGOs, community organizations, businesses, and local leaders to shape programmes around real needs.",
      },
      {
        type: "cta",
        eyebrow: "Let’s build something meaningful",
        title: "Start with a community need.",
        description:
          "Share your CSR goals, focus areas, and timeline. We’ll help shape a practical next step with the right partners and delivery plan.",
        action: "Discuss a CSR programme",
        href: "/contact",
      },
    ],
  },
  contact: {
    heroVariant: "centered",
    title: "Let’s talk about",
    accent: "your requirement.",
    eyebrow: "Contact Annapurna",
    description:
      "Connect with us for product quotes, CSR partnerships, NGO collaborations, or emergency support.",
    image: "/images/flood-relief-assam.webp",
    imageAlt: "Annapurna Enterprises community relief work",
    imageLabel: "Our team is ready to assist",
    primaryAction: { label: "Call +91 72782 10669", href: "tel:+917278210669" },
    secondaryAction: { label: "Send a message", href: "#contact-form" },
    sections: [{ type: "contact" }],
  },
  "impact-story": {
    title: "Flood relief.",
    accent: "Assam.",
    eyebrow: "Impact story · June 2026",
    description:
      "Timely supplies and coordinated logistics helped bring essential support to families affected by severe flooding.",
    image: "/images/flood-relief-assam-ration-kits.webp",
    imageAlt: "Food ration supplies prepared for flood relief in Assam",
    imageLabel: "Rapid response · Community first",
    primaryAction: { label: "Partner with us", href: "/contact" },
    secondaryAction: { label: "All impact stories", href: "/impact" },
    sections: [floodReliefArticle],
  },
  "impact-story/flood-relief-assam": {
    title: "Flood relief.",
    accent: "Assam.",
    eyebrow: "Impact story · June 2026",
    description:
      "Timely supplies and coordinated logistics helped bring essential support to families affected by severe flooding.",
    image: "/images/flood-relief-assam-ration-kits.webp",
    imageAlt: "Food ration supplies prepared for flood relief in Assam",
    imageLabel: "Rapid response · Community first",
    primaryAction: { label: "Partner with us", href: "/contact" },
    secondaryAction: { label: "All impact stories", href: "/impact" },
    sections: [floodReliefArticle],
  },
  "disaster-relief-csr-execution-in-ganjam": {
    title: "From disaster relief",
    accent: "to CSR execution.",
    eyebrow: "Field note · Ganjam, Odisha",
    description:
      "Supporting cyclone-affected families in Surada through coordinated procurement, logistics, and community distribution.",
    image: "/images/flood-relief-distribution.webp",
    imageAlt: "Relief supplies prepared during a community response",
    imageLabel: "Surada · Ganjam · Odisha",
    primaryAction: { label: "Plan a response", href: "/contact" },
    secondaryAction: { label: "More impact stories", href: "/impact" },
    sections: [
      {
        type: "article",
        date: "October 2026",
        paragraphs: [
          "When a natural disaster strikes, communities need fast, organized, dependable support. Annapurna Enterprises helps bridge the gap between disaster relief and meaningful CSR action.",
          "In Surada, Ganjam, Odisha, the relief initiative focused on helping cyclone-affected families access food, drinking water, essential household supplies, and other necessities.",
        ],
        sections: [
          {
            title: "Rapid response when every day matters",
            paragraphs: [
              "The approach coordinates procurement, logistics, and on-ground execution to help essential relief materials reach communities within 1–2 days, wherever operational conditions allow.",
            ],
          },
          {
            title: "End-to-end CSR execution",
            paragraphs: [
              "Effective CSR turns allocated resources into practical support and measurable impact on the ground.",
            ],
            bullets: [
              "Rapid disaster-response coordination",
              "Procurement, packaging, and preparation of relief kits",
              "Transportation and logistics management",
              "On-ground distribution and community coordination",
              "Support for impact-focused programs",
            ],
          },
          {
            title: "From intention to implementation",
            paragraphs: [
              "Through speed, coordination, and community-focused execution, organizations can support relief, recovery, and stronger communities.",
            ],
          },
        ],
      },
    ],
  },
  "annapurna-enterprises-strengthens-disaster-relief-supply-chain": {
    title: "Strengthening the",
    accent: "relief supply chain.",
    eyebrow: "News · August 2026",
    description:
      "Supporting Feeding India and Aahwahan Foundation with essential grocery kits and humanitarian supplies across disaster-affected regions.",
    image: "/images/flood-relief-assam.webp",
    imageAlt: "Disaster relief supply chain and community support",
    imageLabel: "Assam · Gujarat · Odisha",
    primaryAction: { label: "Discuss bulk relief supplies", href: "/contact" },
    secondaryAction: { label: "All impact stories", href: "/impact" },
    sections: [
      {
        type: "article",
        date: "August 2, 2026",
        paragraphs: [
          "During natural disasters, the speed and reliability of relief supplies matter. Annapurna Enterprises supported relief operations by providing grocery kits and humanitarian aid materials to Feeding India and Aahwahan Foundation across disaster-affected regions of Assam, Gujarat, and Odisha.",
          "Complete, well-packed kits help relief organizations focus on reaching affected communities. The work includes packaging, inventory coordination, and timely dispatch.",
        ],
        sections: [
          {
            title: "What goes into a relief kit",
            paragraphs: [
              "Kit contents can be customized to the needs of relief agencies and affected communities. Typical essentials include:",
            ],
            bullets: [
              "Rice, pulses, cooking oil, sugar, salt, and spices",
              "Baby food and nutrition products",
              "Hygiene, sanitation, and women's care essentials",
              "Soap, mosquito repellents, matches, and candles",
              "ORS, water purification tablets, and basic health essentials",
            ],
          },
          {
            title: "Support for NGO and CSR partners",
            paragraphs: [
              "A strong supply chain helps organizations respond to floods, cyclones, earthquakes, and other emergencies. Annapurna supports bulk supplies and customized kits to match each operation.",
            ],
          },
          {
            title: "Building hope through collaboration",
            paragraphs: [
              "Disaster response is not only about delivering supplies—it is also about restoring hope, dignity, and confidence among affected families.",
            ],
          },
        ],
      },
    ],
  },
  "category/disaster-response": {
    title: "Disaster response.",
    accent: "Stories from the field.",
    eyebrow: "Category · Disaster response",
    description:
      "Updates on relief supplies, logistics, and coordinated community support during emergencies.",
    image: "/images/flood-relief-distribution.webp",
    imageAlt: "Relief supplies prepared for a community response",
    imageLabel: "Rapid response · Reliable delivery",
    primaryAction: { label: "Explore disaster relief", href: "/services#disaster-relief" },
    secondaryAction: { label: "Request support", href: "/contact" },
    sections: [
      {
        type: "cards",
        eyebrow: "Related stories",
        title: "Prepared to respond.",
        cards: [
          {
            title: "From disaster relief to CSR execution",
            description:
              "Supporting cyclone-affected families in Surada, Ganjam, Odisha.",
            image: "/images/flood-relief-distribution.webp",
            alt: "Relief supplies prepared for a response program",
            label: "Ganjam · October 2026",
            href: "/disaster-relief-csr-execution-in-ganjam",
          },
          {
            title: "Strengthening the relief supply chain",
            description:
              "Supporting partner-led relief operations across Assam, Gujarat, and Odisha.",
            image: "/images/flood-relief-assam.webp",
            alt: "Disaster relief case study and supply chain support",
            label: "August 2026",
            href: "/annapurna-enterprises-strengthens-disaster-relief-supply-chain",
          },
        ],
        columns: 2,
      },
    ],
  },
  "category/uncategorized": {
    title: "Relief supply chains.",
    accent: "Built on collaboration.",
    eyebrow: "News & updates",
    description:
      "Stories about dependable sourcing, partner-led relief, and getting essential supplies to communities.",
    image: "/images/flood-relief-assam.webp",
    imageAlt: "Annapurna Enterprises relief supply-chain case study",
    imageLabel: "Feeding India · Aahwahan Foundation",
    primaryAction: {
      label: "Read the story",
      href: "/annapurna-enterprises-strengthens-disaster-relief-supply-chain",
    },
    secondaryAction: { label: "Contact our team", href: "/contact" },
    sections: [
      {
        type: "cards",
        eyebrow: "From our partners",
        title: "Stronger networks. Faster response.",
        cards: [
          {
            title: "Strengthening the relief supply chain",
            description:
              "Supporting Feeding India and Aahwahan Foundation with essential grocery kits and humanitarian supplies across Assam, Gujarat, and Odisha.",
            image: "/images/flood-relief-assam.webp",
            alt: "Relief response and supply-chain case study",
            label: "August 2026",
            href: "/annapurna-enterprises-strengthens-disaster-relief-supply-chain",
            linkLabel: "Read the story",
          },
        ],
        columns: 2,
      },
    ],
  },
};

export function getSitePage(slug: string[]) {
  return sitePages[slug.join("/")];
}
