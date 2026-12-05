// Business information extracted verbatim from the live storefront (2026-12-03).
// Anything not present on the live site is intentionally absent — see MIGRATION.md "Missing information".
import type { Category, Coupon, SiteContent } from "@/lib/types";

export const BUSINESS = {
  name: "Pure Harvest Organic",
  legalName: "Pure Harvest Organics",
  tagline: "Pure Food. Honest Sourcing. A Better Harvest.",
  metaDescription:
    "Discover naturally grown, carefully selected organic products delivered fresh to your doorstep.",
  whatsappIntl: "923065568146",
  phoneLocal: "03065568146",
  phoneDisplay: "+92 306 5568146",
  email: "pureharvestorganic@gmail.com",
  address: "Paris Tower Road, Umer Block H13, Islamabad",
  deliveryScope: "Islamabad & Rawalpindi Only (Cash on Delivery)",
  hours: ["Monday – Saturday: 9:00 AM – 8:00 PM", "Sunday: Delivery dispatch active"],
  footerBlurb:
    "Pure Harvest Organics delivers 100% pure stone-ground chakki flour, multigrain blends, and authentic bilona Desi Ghee exclusively to households in Islamabad and Rawalpindi.",
  copyright: "Sourced with care across Pakistan.",
} as const;

/** Legacy pricing rules (from cart + checkout code). */
export const PRICING = {
  currency: "PKR",
  delivery: { standard: 150, express: 250 },
  deliveryLabels: {
    standard: { title: "Standard Delivery", eta: "3–5 Business Days", legacy: "Standard (3-5 Days)" },
    express: { title: "Express Delivery", eta: "1–2 Business Days", legacy: "Express (1-2 Days)" },
  },
  cities: ["Islamabad", "Rawalpindi"],
  states: ["Islamabad Capital", "Punjab (Rawalpindi)"],
} as const;

/** Legacy coupon codes accepted by the live cart (10% off). Admin can manage these in Firestore `coupons`. */
export const LEGACY_COUPONS: Coupon[] = [
  { code: "WELCOME10", percent: 10, active: true, description: "New to Pure Harvest Organic? Get 10% OFF Your First Order!" },
  { code: "PUREHARVEST", percent: 10, active: true, description: "10% off" },
];

export const CATEGORIES: Category[] = [
  {
    slug: "flour",
    name: "Flour & Atta",
    label: "Flour & Atta (Chakki Fresh)",
    description:
      "Chakki fresh, stone-ground, desi white, brown-white mixed, and multigrain flours with natural bran & rich aroma.",
    image: "/images/products/stone-grounded-wheat-flour.webp",
    order: 1,
  },
  {
    slug: "flours-grains-daals",
    name: "Flours, Grains & Daals",
    label: "Flours, Grains & Daals",
    description: "Barley, gluten free, chickpea (besan), maize and millet flours, barley daliya, desi rice and daals.",
    image: "/images/products/premium-barley-flour-jau-atta-hd.webp",
    order: 2,
  },
  {
    slug: "oils-ghee-sweeteners",
    name: "Oils, Ghee & Sweeteners",
    label: "Oils, Ghee & Sweeteners",
    description: "Desi Ghee, canola oil, mustard oil and desi gurr.",
    image: "/images/products/premium-desi-ghee.webp",
    order: 3,
  },
  {
    slug: "spices-seeds",
    name: "Spices & Seeds",
    label: "Spices & Seeds",
    description: "Turmeric, red chilli, garam masala and coriander powders, alsi seed and brown sugar.",
    image: "/images/products/premium-turmeric-powder-haldi-hd.webp",
    order: 4,
  },
];

export const DEFAULT_CONTENT: SiteContent = {
  announcement: "New to Pure Harvest Organic? Get 10% OFF Your First Order! Use code WELCOME10",
  heroEyebrow: "Islamabad & Rawalpindi Delivery",
  heroTitle: "Pure Harvest.",
  heroSubtitle:
    "Pesticide-free stone-ground chakki wheat flours, multigrain atta, and pure Desi Ghee delivered directly to your doorstep in Islamabad and Rawalpindi.",
};

/** Sourcing promise — verbatim from "Why Families Trust Pure Harvest". */
export const VALUES = [
  {
    title: "Traditional Stone Milling",
    body: "Slow cold-ground stone milling retains live nutrients, enzymes, bran, and rich aroma that high-speed commercial steel rollers burn away.",
  },
  {
    title: "Zero Chemicals or Bleach",
    body: "No potassium bromate, chlorine, artificial whitening agents, or synthetic shelf-life extenders. Just 100% whole grain purity.",
  },
  {
    title: "Fresh Small Batch Milling",
    body: "Instead of warehouse-aged stock, our flour and grains are freshly milled and packed in hygienic batches upon order fulfillment.",
  },
];

/** "How It Works: Farm to Your Kitchen" — verbatim. */
export const PROCESS = [
  { title: "Ethical Harvesting", body: "Wheat, grains, and dairy are directly procured from verified pesticide-free farms." },
  { title: "Hygienic Chakki Milling", body: "Cleaned, washed, and stone-ground at low temperatures to lock in original taste." },
  { title: "Moisture-Proof Pack", body: "Sealed in food-grade packaging to protect natural freshness and aroma." },
  { title: "Islamabad & Pindi Delivery", body: "Delivered safely to your doorstep with Cash on Delivery in Islamabad & Rawalpindi." },
];

export const TRUST_POINTS = [
  { title: "100% Stone-Ground", body: "Slow cold stone milling" },
  { title: "Farm Fresh Quality", body: "Direct from local growers" },
  { title: "Zero Preservatives", body: "No bleaching or additives" },
  { title: "Eco Packaging", body: "Food-safe, sealed fresh" },
];

/**
 * Testimonials exactly as published on the live homepage ("Genuine experiences from homes across
 * Islamabad and Rawalpindi."). Their provenance could not be independently verified — see MIGRATION.md.
 */
export const TESTIMONIALS = [
  {
    name: "Dr. Fatima Zahra",
    city: "F-8, Islamabad",
    rating: 5,
    comment:
      "The Stone Grounded Wheat Flour makes exceptionally soft, fragrant rotis. You can truly tell the difference from regular store-bought flour—no heaviness and 100% natural.",
  },
  {
    name: "Kamran Siddiqui",
    city: "Bahria Town, Rawalpindi",
    rating: 5,
    comment:
      "Ordered the Premium Desi Ghee and Desi Wheat Flour. The aroma of the ghee took me back to village kitchens. Timely delivery in Rawalpindi and great packaging.",
  },
  {
    name: "Ayesha Tariq",
    city: "DHA Phase 2, Islamabad",
    rating: 5,
    comment:
      "Ordering on WhatsApp was smooth and fast. The Multigrain Flour is now a staple for our family diet. Reliable, honest organic brand delivering in Islamabad.",
  },
];

export const FAQ = [
  {
    q: "What is Pure Harvest Organics?",
    a: "Pure Harvest Organics is a premium organic food brand focused on providing high-quality, naturally sourced food products to customers in Islamabad and Rawalpindi. Our range includes premium wheat flour, stone-ground flour, multigrain flour, and pure Desi Ghee, with more organic products being introduced over time.",
  },
  {
    q: "What makes Pure Harvest wheat flour different?",
    a: "Our wheat flour is positioned around quality, freshness, and careful processing. We focus on sourcing quality wheat and processing it to preserve its natural characteristics while providing a premium flour suitable for everyday family use.",
  },
  {
    q: "Is Pure Harvest wheat flour organic?",
    a: "Pure Harvest Organics is committed to providing naturally sourced and responsibly produced food products. Our long-term goal is to develop an increasingly integrated organic supply chain, from farming and sourcing through processing and delivery. Specific organic certification claims should only be made for products that have the relevant certification.",
  },
  {
    q: "What types of wheat flour does Pure Harvest offer?",
    a: "We offer a growing range of premium flour products, including:\n• Premium Desi Wheat Flour\n• Desi White Wheat Flour\n• Stone Grounded Wheat Flour\n• Brown & White Mixed Wheat Flour\n• Multigrain Flour\nOur product range is continuously expanding as we introduce more premium food products.",
  },
  {
    q: "What is stone-ground wheat flour?",
    a: "Stone-ground wheat flour is produced by grinding wheat using stone milling methods rather than conventional high-speed industrial milling. This traditional-style processing can help retain more of the grain's natural characteristics and provides a distinctive flour suitable for customers looking for a more traditional wheat experience.",
  },
  {
    q: "What is multigrain flour?",
    a: "Multigrain flour is made using a combination of different grains and ingredients to provide a more varied nutritional profile and flavour compared with conventional wheat flour. Pure Harvest Multigrain Flour is designed for customers looking for a premium alternative for everyday baking and cooking.",
  },
  {
    q: "Is Pure Harvest Desi Ghee pure?",
    a: "Pure Harvest Desi Ghee is positioned as a premium Desi Ghee product, sourced and prepared with a focus on quality and purity. We aim to provide customers with authentic-tasting Desi Ghee suitable for traditional Pakistani cooking, baking and everyday use.",
  },
  {
    q: "Where does Pure Harvest Organics deliver?",
    a: "Pure Harvest currently focuses on Islamabad and Rawalpindi, with delivery options designed to make ordering premium food products convenient for local customers. Delivery charges and available delivery options may vary depending on the location and order.",
  },
  {
    q: "How can I order Pure Harvest Organics products?",
    a: "You can order Pure Harvest products directly through our online store. Simply select your preferred product, choose the required quantity, add it to your cart and complete the checkout process. For selected products or assistance with your order, customers may also contact us through WhatsApp (03065568146).",
  },
  {
    q: "Why should I choose Pure Harvest Organics?",
    a: "Pure Harvest is built for customers who care about quality, authenticity and the food they bring into their homes. We focus on premium products rather than competing solely on the lowest price. Our long-term vision is to build a trusted organic food ecosystem with greater control over sourcing, production, processing and delivery.",
  },
];

export const ABOUT = {
  intro: [
    "At Pure Harvest Organics, we believe that good food begins with good ingredients. In a world of heavily processed food and complex supply chains, we are committed to returning to what matters most: purity, freshness, and responsible production.",
    "Based in the Islamabad and Rawalpindi region, Pure Harvest Organics was founded with a clear mission — to provide families with food products that are naturally sourced, carefully processed, and delivered with integrity.",
  ],
  philosophy: [
    "We focus on traditional food staples that form the backbone of everyday Pakistani meals. From wholesome wheat flours to pure Desi Ghee, our goal is to preserve the natural qualities of the ingredients we work with.",
    "We prioritize stone milling, careful sourcing, and minimal processing so that what reaches your kitchen retains its natural goodness, aroma, and taste.",
  ],
  vision: [
    "Our long-term goal is to build an integrated organic food ecosystem in Pakistan — expanding from responsible sourcing and processing into direct organic farming partnerships and certified organic product lines.",
    "We want to make wholesome, naturally sourced food more accessible to families who care about what they eat.",
  ],
  commitment:
    "Whether you are ordering our stone-ground wheat flour or pure Desi Ghee, our promise is simple: honest food, transparent sourcing, and an unwavering commitment to quality.",
  mission:
    "We started with a simple mission: bringing authentic, unadulterated staple food back to Pakistani dining tables.",
};

export const WA_MESSAGES = {
  general: "Assalam-o-Alaikum, I have an inquiry about Pure Harvest Organics.",
  help: "Assalam-o-Alaikum Pure Harvest Organic, I need assistance with product selection & ordering.",
  order: "Assalam-o-Alaikum, I want to order from Pure Harvest.",
};
