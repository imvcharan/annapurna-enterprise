export type PageCard = {
  title: string;
  description: string;
  image?: string;
  video?: string;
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
};

const serviceCards: PageCard[] = [
  {
    title: "Disaster relief solutions",
    description:
      "Immediate relief materials including food kits, hygiene kits, shelter kits, and emergency supplies.",
    image: "/images/disaster-relief-solutions.png",
    alt: "Disaster relief kits and emergency supplies at a response center",
    label: "Rapid response",
    id: "disaster-relief",
    href: "/disaster-relief-supplies",
    linkLabel: "Explore relief solutions",
  },
  {
    title: "NGO procurement solutions",
    description:
      "End-to-end procurement of quality products tailored to NGO needs, with bulk discounts and flexible terms.",
    image: "/images/ngo-procurement-solutions.png",
    alt: "NGO procurement supplies organized for reliable sourcing",
    label: "Program-ready sourcing",
    id: "ngo-procurement",
    href: "/ngo-procurement",
    linkLabel: "Explore procurement",
  },
  {
    title: "Logistics & distribution",
    description:
      "Efficient pan-India logistics, last-mile delivery, real-time tracking, and reliable courier partners.",
    image: "/images/logistics-distribution.png",
    alt: "Annapurna Enterprises logistics warehouse and distribution fleet",
    label: "Last-mile delivery",
    id: "logistics-distribution",
    href: "/logistics-distribution",
    linkLabel: "Explore delivery",
  },
  {
    title: "CSR support",
    description:
      "Support for planning, executing, and measuring the impact of comprehensive CSR initiatives.",
    image: "/images/csr-support.png",
    alt: "Community education and sustainable development CSR activities",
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
    image: "/images/educational-kits.jpg",
    alt: "School backpack, stationery, and supplies arranged for a student",
    label: "Learn & grow",
  },
  {
    title: "Livelihood kits",
    description: "Ration kits, monthly supplies, and hygiene essentials.",
    image: "/images/livelihood-kits.jpg",
    alt: "Boxes of livelihood supplies stocked in a distribution warehouse",
    label: "Everyday essentials",
  },
  {
    title: "Medical supplies",
    description: "Medical equipment and surgical kits for relief operations.",
    image: "/images/medical-kits.jpg",
    video: "/videos/product-medical-supplies.mp4",
    alt: "Stocked medical supply boxes ready for distribution",
    label: "Health & care",
  },
  {
    title: "Disaster relief kits",
    description: "Food, hygiene, and shelter essentials for emergencies.",
    image: "/images/disaster-relief-kits.png",
    video: "/videos/product-disaster-relief-kits.mp4",
    alt: "Emergency disaster relief kits and response supplies",
    label: "Ready for response",
  },
  {
    title: "Solar products",
    description: "Solar street lights, lamps, and torches.",
    image: "/images/solar-product-supply.png",
    video: "/videos/product-solar-products.mp4",
    alt: "Solar panels, lights, and sustainable energy products",
    label: "Sustainable energy",
  },
  {
    title: "Shelter kits",
    description: "Tents, tarpaulins, rope, and blankets for emergency shelter.",
    image: "/images/shelter-kits-card.png",
    alt: "Annapurna Enterprises shelter kit with tarpaulin, rope, and tools",
    label: "Safe shelter",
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
  image: "/images/products-hero.png",
  imageAlt: "Relief supplies, health services, education, livelihoods, and solar programs",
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
        "Bulk orders are available for NGOs, CSR teams, and government organizations. Our team can help shape quantities and product combinations around your program.",
      ],
      image: "/images/ration-kits.jpeg",
      video: "/videos/product-bulk-ordering.mp4",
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
    image: "/images/solution-for-every-need.png",
    imageAlt: "Community programs supporting food security, healthcare, livelihoods, and education",
    imageLabel: "Built for the moment that matters",
    primaryAction: {
      label: "Contact our team",
      href: "/contact",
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
        cards: [
          ...serviceCards,
          {
            title: "Monthly ration supplies",
            description:
              "Scheduled ration supplies for ashrams and welfare organizations, with quantities and delivery plans tailored to the people they support.",
            image: "/images/monthly-ration-supplies.png",
            alt: "Monthly ration supplies prepared for community distribution",
            label: "Recurring community support",
            id: "monthly-ration-supplies",
            href: "/contact",
            linkLabel: "Contact our team",
          },
        ],
        columns: 3,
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
    primaryAction: { label: "Discuss your requirements", href: "/contact" },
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
        action: "Contact our team",
        href: "/contact",
      },
    ],
  },
  "logistics-distribution": {
    title: "Reliable logistics.",
    accent: "Right to the last mile.",
    eyebrow: "Logistics & distribution",
    description:
      "Coordinate pan-India movement, last-mile delivery, tracking, and dependable courier partners for rapid distribution.",
    image: "/images/logistics-distribution.png",
    imageAlt: "Annapurna Enterprises logistics warehouse and distribution fleet",
    imageLabel: "From dispatch to doorstep",
    primaryAction: { label: "Plan a delivery", href: "/contact" },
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
    image: "/images/annapurna-about-hero.png",
    imageAlt: "Community children sharing a meal during an Annapurna social impact program",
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
        alt: "Annapurna Enterprises flood-relief response in Assam, delivering emergency kits to affected communities",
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
          { value: "22+", label: "States covered" },
          { value: "50+", label: "NGO partnerships" },
          { value: "2–3 days", label: "Average delivery" },
          { value: "1,00,000+", label: "Kits delivered" },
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
    image: "/images/social-impact.png",
    imageAlt: "Women harvesting vegetables in an Annapurna community agriculture program",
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
        tone: "sage",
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
    primaryAction: { label: "Discuss your program", href: "/contact" },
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
    image: "/images/our-impact-india.png",
    imageAlt: "Education, livelihoods, and community support programs across India",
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
            video: "/videos/flood-relief-assam.mp4",
            alt: "Supplies prepared for flood relief distribution",
            label: "Disaster relief · June 2026",
            href: "/impact-story/flood-relief-assam",
          },
          {
            title: "Education support in Rajasthan",
            description:
              "Provided smart TVs and stationery kits to 20+ schools, impacting over 2,000 students.",
            image: "/images/education-kits.jpeg",
            video: "/videos/education-support-rajasthan.mp4",
            alt: "Students participating in a learning program",
            label: "Education · May 2026",
          },
          {
            title: "Livelihood support in Tamil Nadu",
            description:
              "Distributed monthly ration kits and hygiene supplies to 500+ families.",
            image: "/images/ration-kits.jpeg",
            video: "/videos/livelihood-tamil-nadu.mp4",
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
          { value: "22+", label: "States covered" },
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
    title: "Make purpose",
    accent: "visible in communities.",
    eyebrow: "CSR collaboration",
    description:
      "Build CSR initiatives with local partners—from clean energy and education to women’s livelihoods and community resilience. We help shape each programme, coordinate implementation, and report on progress.",
    image: "/images/education-kits.jpeg",
    imageAlt: "Students taking part in a digital classroom program",
    imageLabel: "Co-create · Deliver · Measure",
    primaryAction: { label: "Build a CSR programme", href: "/contact" },
    secondaryAction: { label: "Explore our impact", href: "/impact" },
    sections: [
      {
        type: "cards",
        eyebrow: "The partnership",
        title: "From first idea to measurable progress.",
        intro:
          "Bring your goals, community insight, and delivery partners together in one practical plan.",
        cards: [
          {
            title: "Purpose-led design",
            description:
              "Shape programmes around local priorities and your organisation’s CSR objectives.",
            label: "01",
          },
          {
            title: "Collaborative partnerships",
            description:
              "Coordinate businesses, NGOs, suppliers, and community leaders around shared outcomes.",
            label: "02",
          },
          {
            title: "Impact clarity",
            description:
              "Agree on practical milestones and transparent updates from planning through delivery.",
            label: "03",
          },
          {
            title: "Responsible delivery",
            description:
              "Keep roles clear, involve community partners, and report progress from planning through review.",
            label: "04",
          },
        ],
        columns: 2,
      },
      {
        type: "stats",
        eyebrow: "Our reach",
        title: "A network built to deliver.",
        items: [
          { value: "22+", label: "States covered" },
          { value: "50+", label: "NGO partnerships" },
          { value: "1,00,000+", label: "Kits delivered" },
          { value: "2–3 days", label: "Average delivery" },
        ],
      },
      {
        type: "cards",
        eyebrow: "Where we can work together",
        title: "Programmes for resilient, thriving communities.",
        intro:
          "Choose a focus area or combine several into a coordinated, locally relevant CSR programme.",
        cards: [
          {
            title: "Solar & sustainability",
            description:
              "Explore solar-powered solutions, energy access, and practical sustainability initiatives shaped around local priorities.",
            image: "/images/solar-products.jpeg",
            alt: "Solar panels and solar-powered equipment prepared for a community program",
            label: "Climate action",
          },
          {
            title: "Tree plantation",
            description:
              "Support native tree planting and community stewardship to nurture greener, more climate-resilient places.",
            image: "/images/tree-plantation.png",
            alt: "Community volunteers planting trees for a greener village",
            label: "Environment",
          },
          {
            title: "School renovation & science labs",
            description:
              "Improve learning spaces with school upgrades, science-lab equipment, and hands-on STEM learning support.",
            image: "/images/school-renovation-science-labs.png",
            alt: "Renovated school science and technology lab with students",
            label: "Better learning spaces",
          },
          {
            title: "Ration supplies",
            description:
              "Design CSR-led food-security initiatives with local NGOs, matching essential support to assessed community needs.",
            image: "/images/ration-kits.jpeg",
            alt: "Essential food items arranged for ration-kit distribution",
            label: "Community essentials",
          },
          {
            title: "Emergency disaster relief response",
            description:
              "Support CSR-funded preparedness and relief programmes with trusted NGOs, shaped around local risk and recovery needs.",
            image: "/images/emergency-disaster-relief-response.png",
            alt: "Emergency disaster relief response distributing essential supplies",
            label: "Rapid response",
          },
          {
            title: "Women’s empowerment",
            description:
              "Support women’s health, skills, and livelihood opportunities in collaboration with trusted local partners.",
            image: "/images/livelihood-kits.jpeg",
            alt: "Hygiene essentials included in a community support kit",
            label: "Opportunity & wellbeing",
          },
          {
            title: "Educational development",
            description:
              "Invest in digital learning, educational materials, scholarships, and programmes that help students thrive.",
            image: "/images/educational-development.png",
            alt: "Community educational development with students and learning resources",
            label: "Learning for the future",
          },
        ],
        columns: 3,
      },
      {
        type: "steps",
        eyebrow: "How we work",
        title: "A clear path from commitment to community impact.",
        intro:
          "A collaborative process keeps the programme grounded, coordinated, and accountable.",
        items: [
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
              "Activate the programme with local NGOs and community teams, keeping participation and intended outcomes at the centre.",
          },
          {
            number: "04",
            title: "Review & report",
            description:
              "Share progress, learnings, and outcome updates with your team and stakeholders.",
          },
        ],
      },
      {
        type: "cards",
        eyebrow: "Connected outcomes",
        title: "Progress that reaches beyond one project.",
        intro:
          "Well-designed CSR programmes can support healthier, more capable, and more resilient communities.",
        cards: [
          {
            title: "Health & wellness",
            description:
              "Strengthen wellbeing through access to essential supplies and community-led health initiatives.",
          },
          {
            title: "Education & skills",
            description:
              "Help learners build knowledge and practical skills for a changing future.",
          },
          {
            title: "Environment & conservation",
            description:
              "Support responsible resource use, greener spaces, and local environmental action.",
          },
          {
            title: "Economic empowerment",
            description:
              "Create pathways to skills, livelihoods, and greater economic participation.",
          },
        ],
        columns: 2,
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
    image: "/images/flood-relief-assam.png",
    imageAlt: "Annapurna Enterprises community relief work",
    imageLabel: "Our team is ready to assist",
    primaryAction: { label: "Call +91 72782 10669", href: "tel:+917278210669" },
    secondaryAction: { label: "Send a message", href: "#contact-form" },
    sections: [{ type: "contact" }],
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
    primaryAction: { label: "Discuss an education kit", href: "/contact" },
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
