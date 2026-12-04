export type PageCard = {
  title: string;
  description: string;
  image?: string;
  alt?: string;
  label?: string;
  id?: string;
  href?: string;
  linkLabel?: string;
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
      tone?: "light" | "dark";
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
      quote?: boolean;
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
};

const serviceCards: PageCard[] = [
  {
    title: "Disaster relief solutions",
    description:
      "Immediate relief materials including food kits, hygiene kits, shelter kits, and emergency supplies.",
    image: "/images/flood-relief-distribution.jpeg",
    alt: "Relief supplies being prepared for a community program",
    label: "Rapid response",
    id: "disaster-relief",
    href: "/disaster-relief-supplies",
    linkLabel: "Explore relief solutions",
  },
  {
    title: "NGO procurement solutions",
    description:
      "End-to-end procurement of quality products tailored to NGO needs, with bulk discounts and flexible terms.",
    image: "/images/ration-kits.jpeg",
    alt: "Food essentials arranged for a community support kit",
    label: "Program-ready sourcing",
    id: "ngo-procurement",
    href: "/ngo-procurement",
    linkLabel: "Explore procurement",
  },
  {
    title: "Logistics & distribution",
    description:
      "Efficient pan-India logistics, last-mile delivery, real-time tracking, and reliable courier partners.",
    image: "/images/flood-relief-assam.png",
    alt: "Relief supply-chain case study showing packing and distribution",
    label: "Last-mile delivery",
    id: "logistics-distribution",
    href: "/logistics-distribution",
    linkLabel: "Explore delivery",
  },
  {
    title: "CSR support",
    description:
      "Support for planning, executing, and measuring the impact of comprehensive CSR initiatives.",
    image: "/images/education-kits.jpeg",
    alt: "Students taking part in a community learning program",
    label: "From plan to impact",
    id: "csr-support",
    href: "/csr-collaboration",
    linkLabel: "Explore CSR support",
  },
];

const productCards: PageCard[] = [
  {
    title: "Education kits",
    description: "Smart TVs, stationery, and sports kits for learning programs.",
    image: "/images/education-kits.jpeg",
    alt: "Students taking part in a community learning program",
    label: "Learn & grow",
    href: "/product/education-kits",
  },
  {
    title: "Livelihood kits",
    description: "Ration kits, monthly supplies, and hygiene essentials.",
    image: "/images/ration-kits.jpeg",
    alt: "Ration staples prepared for community distribution",
    label: "Everyday essentials",
    href: "/request-quote",
  },
  {
    title: "Medical supplies",
    description: "Medical equipment and surgical kits for relief operations.",
    label: "Health & care",
    href: "/request-quote",
  },
  {
    title: "Disaster relief kits",
    description: "Food, hygiene, and shelter essentials for emergencies.",
    image: "/images/flood-relief-distribution.jpeg",
    alt: "Supplies gathered for a flood relief program",
    label: "Ready for response",
    href: "/services#disaster-relief",
  },
  {
    title: "Solar products",
    description: "Solar street lights, lamps, and torches.",
    image: "/images/solar-products.jpeg",
    alt: "Solar products ready for distribution",
    label: "Sustainable energy",
    href: "/request-quote",
  },
  {
    title: "Shelter kits",
    description: "Tents, tarpaulins, rope, and blankets for emergency shelter.",
    label: "Safe shelter",
    href: "/request-quote",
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
    "Browse ready-to-ship categories for disaster relief, healthcare, education, livelihood, and sustainable energy.",
  image: "/images/education-kits.jpeg",
  imageAlt: "Students participating in a community education program",
  imageLabel: "Essentials for every program",
  primaryAction: { label: "Request a custom quote", href: "/request-quote" },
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
        "Bulk orders are available for NGOs, CSR teams, and government organizations. Our team can help shape quantities and product combinations around your program.",
      ],
      image: "/images/ration-kits.jpeg",
      alt: "Food essentials arranged for a community support kit",
      bullets: [
        "Customizable quantities",
        "Special NGO pricing",
        "Flexible payment terms",
        "Quality assurance",
      ],
    },
    {
      type: "cards",
      eyebrow: "Why Annapurna",
      title: "A dependable supply partner.",
      cards: [
        {
          title: "Quality verified",
          description:
            "Products are sourced from verified suppliers and quality checked.",
          label: "01",
        },
        {
          title: "Competitive pricing",
          description:
            "Bulk discounts and special pricing are available for NGOs and non-profits.",
          label: "02",
        },
        {
          title: "Quick delivery",
          description:
            "Average delivery is 2–3 days across India, with tracking.",
          label: "03",
        },
        {
          title: "Customizable",
          description:
            "Tailor products and quantities to your specific requirements.",
          label: "04",
        },
      ],
      columns: 4,
    },
  ],
};

export const sitePages: Record<string, SitePage> = {
  services: {
    title: "End-to-end solutions",
    accent: "for every need.",
    eyebrow: "Our services",
    description:
      "From emergency relief to ongoing CSR programs, we bring procurement, logistics, and on-ground support together.",
    image: "/images/flood-relief-distribution.jpeg",
    imageAlt: "Relief supplies prepared during a community response program",
    imageLabel: "Built for the moment that matters",
    primaryAction: {
      label: "Request a quote",
      href: "/request-quote",
    },
    secondaryAction: {
      label: "See how we work",
      href: "#our-approach",
    },
    sections: [
      {
        type: "cards",
        eyebrow: "One connected network",
        title: "Support for every step.",
        intro:
          "Choose the service that fits your program. Our team can combine capabilities around your needs and timeline.",
        cards: serviceCards,
        columns: 2,
      },
      {
        type: "steps",
        eyebrow: "Our approach",
        title: "From the first brief to final delivery.",
        intro:
          "A coordinated process keeps the right essentials moving toward the people who need them.",
        items: [
          {
            number: "01",
            title: "Understand the need",
            description:
              "Align on your program, community, quantities, and timeline.",
          },
          {
            number: "02",
            title: "Source with care",
            description:
              "Procure and quality-check essentials to match your requirements.",
          },
          {
            number: "03",
            title: "Move with purpose",
            description:
              "Coordinate packaging, logistics, and last-mile delivery.",
          },
          {
            number: "04",
            title: "Measure the work",
            description:
              "Support execution and impact reporting for CSR initiatives.",
          },
        ],
      },
      {
        type: "cards",
        eyebrow: "Why choose us",
        title: "Reliable where it matters most.",
        cards: [
          {
            title: "Pan-India presence",
            description:
              "A nationwide network supporting delivery across major regions.",
            label: "01",
          },
          {
            title: "Fast delivery",
            description:
              "Average delivery within 2–3 days across India.",
            label: "02",
          },
          {
            title: "Quality assured",
            description:
              "Verified suppliers and quality control for essential products.",
            label: "03",
          },
          {
            title: "Cost effective",
            description:
              "Bulk discounts and flexible terms for NGOs and partners.",
            label: "04",
          },
        ],
        columns: 4,
      },
    ],
  },
  "disaster-relief-supplies": {
    title: "Relief that arrives",
    accent: "when it matters.",
    eyebrow: "Disaster relief solutions",
    description:
      "Immediate response with food kits, hygiene kits, shelter kits, and emergency supplies for organizations supporting communities in crisis.",
    image: "/images/flood-relief-distribution.jpeg",
    imageAlt: "Essential relief supplies prepared for community distribution",
    imageLabel: "Rapid response · Community first",
    primaryAction: { label: "Request emergency support", href: "/contact" },
    secondaryAction: { label: "Explore all services", href: "/services" },
    sections: [
      {
        type: "cards",
        eyebrow: "Relief essentials",
        title: "The essentials, thoughtfully prepared.",
        intro:
          "Kit contents can be shaped around the situation, partner requirements, and needs of affected communities.",
        cards: [
          {
            title: "Food kits",
            description:
              "Essential food supplies for families and relief operations.",
            label: "Immediate needs",
          },
          {
            title: "Hygiene kits",
            description:
              "Personal care and sanitation essentials for community support.",
            label: "Health & dignity",
          },
          {
            title: "Shelter kits",
            description:
              "Tents, tarpaulins, rope, blankets, and other shelter essentials.",
            label: "Safety & shelter",
          },
          {
            title: "Emergency supplies",
            description:
              "Program-specific essentials coordinated for rapid response.",
            label: "Custom support",
          },
        ],
        columns: 2,
      },
      {
        type: "steps",
        eyebrow: "Rapid response",
        title: "Coordinate the work. Move the essentials.",
        items: [
          {
            number: "01",
            title: "Assess",
            description:
              "Understand the immediate needs, quantities, and delivery locations.",
          },
          {
            number: "02",
            title: "Prepare",
            description:
              "Source, quality-check, and package the required relief materials.",
          },
          {
            number: "03",
            title: "Deliver",
            description:
              "Coordinate logistics and distribution with relief partners.",
          },
        ],
      },
      {
        type: "stats",
        eyebrow: "Flood relief · Assam",
        items: [
          { value: "5,000+", label: "Beneficiaries supported" },
          { value: "48 hours", label: "Relief delivery response" },
        ],
      },
    ],
  },
  "ngo-procurement": {
    title: "Procurement built",
    accent: "around your program.",
    eyebrow: "NGO procurement solutions",
    description:
      "End-to-end procurement of quality products tailored to NGO needs, with bulk discounts and flexible payment terms.",
    image: "/images/ration-kits.jpeg",
    imageAlt: "Food essentials arranged for a community program",
    imageLabel: "Quality essentials · Program-ready",
    primaryAction: { label: "Plan your procurement", href: "/request-quote" },
    secondaryAction: { label: "Browse products", href: "/products" },
    sections: [
      {
        type: "cards",
        eyebrow: "Procurement support",
        title: "A simpler way to source what you need.",
        cards: [
          {
            title: "Tailored product mix",
            description:
              "Build a supply list around your program, people, and requirements.",
            label: "01",
          },
          {
            title: "Bulk ordering",
            description:
              "Coordinate larger quantities for NGO and CSR initiatives.",
            label: "02",
          },
          {
            title: "Flexible terms",
            description:
              "Discuss payment terms and delivery needs with our team.",
            label: "03",
          },
          {
            title: "Quality assurance",
            description:
              "Products sourced from verified suppliers and quality checked.",
            label: "04",
          },
        ],
        columns: 2,
      },
      {
        type: "story",
        eyebrow: "Made for mission-led teams",
        title: "Keep your focus on the people behind every program.",
        paragraphs: [
          "We bring product sourcing and supply coordination together, so NGO teams can plan essential procurement around their program needs.",
          "From education and livelihood kits to relief and hygiene supplies, our team can help coordinate the right mix and quantities.",
        ],
        image: "/images/education-kits.jpeg",
        alt: "Students taking part in a community learning program",
        bullets: [
          "Education and learning essentials",
          "Ration and livelihood kits",
          "Hygiene and relief supplies",
        ],
      },
      {
        type: "cta",
        eyebrow: "Start with your requirements",
        title: "Tell us what your program needs.",
        description:
          "Share your product list, quantities, and timeline to plan the next step.",
        action: "Request a procurement quote",
        href: "/request-quote",
      },
    ],
  },
  "logistics-distribution": {
    title: "Reliable logistics.",
    accent: "Right to the last mile.",
    eyebrow: "Logistics & distribution",
    description:
      "Coordinate pan-India movement, last-mile delivery, tracking, and dependable courier partners for rapid distribution.",
    image: "/images/flood-relief-assam.png",
    imageAlt: "Relief supply chain, packaging, and community distribution",
    imageLabel: "From dispatch to doorstep",
    primaryAction: { label: "Plan a delivery", href: "/request-quote" },
    secondaryAction: { label: "Explore all services", href: "/services" },
    sections: [
      {
        type: "cards",
        eyebrow: "A connected delivery network",
        title: "Make every movement count.",
        cards: [
          {
            title: "Pan-India logistics",
            description:
              "Coordinate movement of essentials across major regions.",
            label: "Nationwide",
          },
          {
            title: "Last-mile delivery",
            description:
              "Support distribution beyond the main transport route.",
            label: "On the ground",
          },
          {
            title: "Real-time tracking",
            description:
              "Keep visibility on shipments as supplies make their way to the destination.",
            label: "Informed",
          },
          {
            title: "Courier partners",
            description:
              "Work with reliable courier partners to support rapid distribution.",
            label: "Reliable",
          },
        ],
        columns: 2,
      },
      {
        type: "steps",
        eyebrow: "From warehouse to handover",
        title: "A clear route for every delivery.",
        items: [
          {
            number: "01",
            title: "Prepare",
            description:
              "Confirm products, quantities, and destination details.",
          },
          {
            number: "02",
            title: "Pack",
            description:
              "Coordinate packaging and dispatch readiness.",
          },
          {
            number: "03",
            title: "Move",
            description:
              "Use a reliable logistics network for pan-India delivery.",
          },
          {
            number: "04",
            title: "Distribute",
            description:
              "Support last-mile delivery and program distribution.",
          },
        ],
      },
      {
        type: "stats",
        eyebrow: "Delivery at a glance",
        items: [
          { value: "2–3 days", label: "Average delivery across India" },
          { value: "Pan-India", label: "Logistics and distribution" },
        ],
      },
    ],
  },
  "about-us": {
    title: "Driving impact.",
    accent: "Delivering hope.",
    eyebrow: "About Annapurna",
    description:
      "Annapurna Enterprises supports communities across India through education, livelihood development, and crisis response.",
    image: "/images/education-kits.jpeg",
    imageAlt: "Community members taking part in an education program",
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
        image: "/images/flood-relief-assam.png",
        alt: "Annapurna Enterprises flood-relief case study in Assam",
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
      {
        type: "stats",
        eyebrow: "Our work at a glance",
        items: [
          { value: "15+", label: "States covered" },
          { value: "50+", label: "NGO partnerships" },
          { value: "2–3 days", label: "Average delivery" },
          { value: "10,000+", label: "Kits delivered" },
        ],
      },
    ],
  },
  partners: {
    title: "United towards",
    accent: "social impact.",
    eyebrow: "Our partners",
    description:
      "We work with NGOs, corporate partners, and organizations committed to creating lasting social change.",
    image: "/images/flood-relief-assam.png",
    imageAlt: "Relief work and community support in Assam",
    imageLabel: "50+ NGO partnerships",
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
            description: "Access to 50+ NGO partners and organizations.",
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
        tone: "dark",
      },
    ],
  },
  products: productsPage,
  product: productsPage,
  solutions: {
    title: "One partner.",
    accent: "Every step of the way.",
    eyebrow: "Solutions",
    description:
      "Connect essential products with procurement, logistics, and community-focused delivery.",
    image: "/images/ration-kits.jpeg",
    imageAlt: "Food essentials prepared for a community program",
    imageLabel: "Sourcing · Supply · Delivery",
    primaryAction: { label: "Plan your program", href: "/request-quote" },
    secondaryAction: { label: "Browse products", href: "/products" },
    sections: [
      {
        type: "cards",
        eyebrow: "Built for your mission",
        title: "A practical mix of support.",
        intro:
          "Choose an essential product category or connect with us to coordinate sourcing, logistics, and on-ground program support.",
        cards: [
          ...serviceCards,
          {
            title: "Education & learning",
            description:
              "Smart TVs, stationery, and sports kits for school and community programs.",
            image: "/images/education-kits.jpeg",
            alt: "Students taking part in a community learning program",
            label: "Learning",
            href: "/product/education-kits",
          },
          {
            title: "Sustainable energy",
            description:
              "Solar street lights, lamps, and torches for community initiatives.",
            image: "/images/solar-products.jpeg",
            alt: "Solar products prepared for community distribution",
            label: "Solar",
            href: "/products",
          },
        ],
        columns: 3,
      },
      {
        type: "steps",
        eyebrow: "How we deliver",
        title: "A connected journey from need to impact.",
        items: [
          {
            number: "01",
            title: "Understand",
            description: "Shape the scope around your program and community.",
          },
          {
            number: "02",
            title: "Source",
            description: "Coordinate quality essentials and procurement.",
          },
          {
            number: "03",
            title: "Deliver",
            description: "Move supplies through logistics to the last mile.",
          },
          {
            number: "04",
            title: "Measure",
            description: "Support execution and impact reporting.",
          },
        ],
      },
    ],
  },
  impact: {
    title: "Transforming lives",
    accent: "across India.",
    eyebrow: "Impact stories",
    description:
      "Explore community programs across disaster response, education, and livelihood—and the work behind each one.",
    image: "/images/flood-relief-assam.png",
    imageAlt: "Flood relief response and community support in Assam",
    imageLabel: "Timely action. Measurable impact.",
    primaryAction: { label: "Read a case study", href: "/impact-story/flood-relief-assam" },
    secondaryAction: { label: "Partner with us", href: "/contact" },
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
            image: "/images/flood-relief-distribution.jpeg",
            alt: "Supplies prepared for flood relief distribution",
            label: "Disaster relief · June 2026",
            href: "/impact-story/flood-relief-assam",
          },
          {
            title: "Education support in Rajasthan",
            description:
              "Provided smart TVs and stationery kits to 20+ schools, impacting over 2,000 students.",
            image: "/images/education-kits.jpeg",
            alt: "Students participating in a learning program",
            label: "Education · May 2026",
          },
          {
            title: "Livelihood support in Tamil Nadu",
            description:
              "Distributed monthly ration kits and hygiene supplies to 500+ families.",
            image: "/images/ration-kits.jpeg",
            alt: "Ration essentials arranged for distribution",
            label: "Livelihood · April 2026",
          },
        ],
        columns: 3,
      },
      {
        type: "stats",
        eyebrow: "Our impact by numbers",
        items: [
          { value: "15+", label: "States covered" },
          { value: "50+", label: "NGO partnerships" },
          { value: "10,000+", label: "Lives impacted" },
          { value: "2–3 days", label: "Average delivery" },
        ],
      },
      {
        type: "cards",
        eyebrow: "Where we create impact",
        title: "Focused on lasting change.",
        cards: [
          {
            title: "Disaster relief",
            description: "Emergency response and essential materials.",
          },
          {
            title: "Education",
            description:
              "Educational support and skill development for underserved communities.",
          },
          {
            title: "Healthcare",
            description:
              "Medical camps and healthcare access for rural and remote areas.",
          },
          {
            title: "Livelihood",
            description:
              "Skills training and employment opportunities for economic empowerment.",
          },
          {
            title: "Environment",
            description:
              "Sustainability initiatives and environmental conservation.",
          },
        ],
        columns: 3,
      },
    ],
  },
  "csr-collaboration": {
    title: "Extraordinary CSR",
    accent: "collaborations.",
    eyebrow: "CSR collaboration",
    description:
      "Bold, measurable partnerships that connect business purpose with community needs and lasting outcomes.",
    image: "/images/education-kits.jpeg",
    imageAlt: "Students engaged in a community learning program",
    imageLabel: "Purpose-led programs",
    primaryAction: { label: "Discuss your project", href: "/contact" },
    secondaryAction: { label: "See our impact", href: "/impact" },
    sections: [
      {
        type: "cards",
        eyebrow: "What makes a strong partnership",
        title: "Purpose, partnership, proof.",
        cards: [
          {
            title: "Purpose-led design",
            description:
              "Connect business values with community needs and meaningful outcomes.",
            label: "01",
          },
          {
            title: "Collaborative partnerships",
            description:
              "Bring businesses, NGOs, and local leaders together for sustained change.",
            label: "02",
          },
          {
            title: "Impact clarity",
            description:
              "Use transparent monitoring, clear reporting, and measurable results.",
            label: "03",
          },
          {
            title: "Innovative programs",
            description:
              "Design programs that respond to communities and create meaningful results.",
            label: "04",
          },
        ],
        columns: 2,
      },
      {
        type: "steps",
        eyebrow: "What we deliver",
        title: "A tailored journey from strategy to impact.",
        items: [
          {
            number: "01",
            title: "Strategic roadmap",
            description:
              "Identify priorities, stakeholder roles, and measurable goals.",
          },
          {
            number: "02",
            title: "Program delivery",
            description:
              "Coordinate implementation, community activation, and on-ground execution.",
          },
          {
            number: "03",
            title: "Impact reporting",
            description:
              "Share progress and data-backed reporting for internal teams and stakeholders.",
          },
        ],
      },
      {
        type: "cards",
        eyebrow: "Partnership themes",
        title: "Focus areas for shared progress.",
        cards: [
          {
            title: "Health & wellness",
            description:
              "Health camps, community screenings, and wellness programs.",
          },
          {
            title: "Education & skills",
            description:
              "Scholarships, digital learning, and livelihood training.",
          },
          {
            title: "Environment & conservation",
            description:
              "Sustainability projects, tree planting, and eco-solutions.",
          },
          {
            title: "Economic empowerment",
            description:
              "Income support, market access, and entrepreneurship programs.",
          },
        ],
        columns: 2,
      },
    ],
  },
  contact: {
    title: "Let’s talk about",
    accent: "your requirement.",
    eyebrow: "Contact Annapurna",
    description:
      "Connect with us for product quotes, CSR partnerships, NGO collaborations, or emergency support.",
    image: "/images/flood-relief-assam.png",
    imageAlt: "Annapurna Enterprises community relief work",
    imageLabel: "Our team is ready to assist",
    primaryAction: { label: "Call +91 72782 10669", href: "tel:+917278210669" },
    secondaryAction: { label: "Request a quote", href: "/request-quote" },
    sections: [{ type: "contact" }],
  },
  "request-quote": {
    title: "Let’s plan your",
    accent: "next delivery.",
    eyebrow: "Request a quote",
    description:
      "Tell us what your program needs. Share the products, quantities, and delivery details, and our team will follow up.",
    image: "/images/ration-kits.jpeg",
    imageAlt: "Food essentials prepared for a community support kit",
    imageLabel: "Custom quantities · NGO pricing",
    primaryAction: { label: "Call +91 72782 10669", href: "tel:+917278210669" },
    secondaryAction: { label: "View products", href: "/products" },
    sections: [{ type: "contact", quote: true }],
  },
  "product/education-kits": {
    title: "Tools for learning.",
    accent: "Room to grow.",
    eyebrow: "Education kits",
    description:
      "Learning essentials for schools, CSR initiatives, and NGO programs—from digital classrooms to stationery and sports.",
    image: "/images/education-kits.jpeg",
    imageAlt: "Students participating in a community learning program",
    imageLabel: "Education & learning",
    primaryAction: { label: "Customize an education kit", href: "/request-quote" },
    secondaryAction: { label: "Back to all products", href: "/products" },
    sections: [
      {
        type: "cards",
        eyebrow: "What we offer",
        title: "A more complete learning experience.",
        cards: [
          {
            title: "Smart TVs for digital learning",
            description:
              "Support interactive lessons, access to digital content, and engaging classroom experiences.",
            label: "Digital learning",
          },
          {
            title: "Stationery kits",
            description:
              "Notebooks, pens, pencils, erasers, sharpeners, and drawing materials for everyday academic needs.",
            label: "Everyday learning",
          },
          {
            title: "Sports kits",
            description:
              "Indoor and outdoor equipment such as footballs, cricket kits, and skipping ropes.",
            label: "Holistic development",
          },
        ],
        columns: 3,
      },
      {
        type: "story",
        eyebrow: "Made for your program",
        title: "Customizable, durable, and impact driven.",
        paragraphs: [
          "Education kits can be tailored to institutional requirements and are suited to CSR initiatives, school programs, and NGO projects.",
          "The goal is to support digital transformation, provide essential learning tools, and encourage physical development.",
        ],
        image: "/images/education-kits.jpeg",
        alt: "A community education activity with students",
        bullets: [
          "High-quality, cost-effective solutions",
          "Customizable kit contents",
          "Support for schools and community programs",
        ],
      },
    ],
  },
  "impact-story": {
    title: "Flood relief.",
    accent: "Assam.",
    eyebrow: "Impact story · June 2026",
    description:
      "Timely supplies and coordinated logistics helped bring essential support to families affected by severe flooding.",
    image: "/images/flood-relief-assam.png",
    imageAlt: "Flood relief case study from Assam",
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
    image: "/images/flood-relief-assam.png",
    imageAlt: "Flood relief case study from Assam",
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
    image: "/images/flood-relief-distribution.jpeg",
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
    image: "/images/flood-relief-assam.png",
    imageAlt: "Disaster relief supply chain and community support",
    imageLabel: "Assam · Gujarat · Odisha",
    primaryAction: { label: "Discuss bulk relief supplies", href: "/request-quote" },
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
    image: "/images/flood-relief-distribution.jpeg",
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
            image: "/images/flood-relief-distribution.jpeg",
            alt: "Relief supplies prepared for a response program",
            label: "Ganjam · October 2026",
            href: "/disaster-relief-csr-execution-in-ganjam",
          },
          {
            title: "Strengthening the relief supply chain",
            description:
              "Supporting partner-led relief operations across Assam, Gujarat, and Odisha.",
            image: "/images/flood-relief-assam.png",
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
    image: "/images/flood-relief-assam.png",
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
            image: "/images/flood-relief-assam.png",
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
