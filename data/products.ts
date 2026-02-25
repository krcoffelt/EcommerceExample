import { Product } from "@/lib/types";

export const products: Product[] = [
  {
    id: "p1",
    slug: "moonlight-herbal-kit",
    name: "Moonlight Herbal Kit",
    shortDescription: "Lavender chamomile tea blend with evening reset guide.",
    description:
      "A calming tea ritual with organic lavender, chamomile, and lemon balm. Designed for nightly wind-down and better sleep consistency.",
    category: "Tea Blends",
    image: "/Moonlight.png",
    imageAlt: "Tea set with herbs on a wooden table",
    badges: ["Best Seller"],
    stockStatus: "in-stock",
    priceCents: 4800,
    compareAtCents: 5600,
    rating: 4.8,
    reviewCount: 214,
    options: ["One-Time", "2-Pack"]
  },
  {
    id: "p2",
    slug: "cedar-soak-refill",
    name: "Cedar Soak Refill",
    shortDescription: "Mineral-rich bath soak refill pouch.",
    description:
      "A mineral and cedar infused bath soak for muscle release and stress reset. Designed as a refill for low-waste routines.",
    category: "Bath Rituals",
    image: "/CedarOak.png",
    imageAlt: "Bath salts and natural ingredients",
    badges: ["Low Waste"],
    stockStatus: "in-stock",
    priceCents: 3600,
    rating: 4.6,
    reviewCount: 98,
    options: ["Single", "3-Pack"]
  },
  {
    id: "p3",
    slug: "night-oil-duo",
    name: "Night Oil Duo",
    shortDescription: "Aromatherapy roll-on pair for sleep and recovery.",
    description:
      "Two essential oil roll-ons crafted for evening focus release and deep rest. Pocket-sized and TSA-friendly.",
    category: "Aroma",
    image: "/NightOil.png",
    imageAlt: "Essential oil bottles on neutral fabric",
    badges: ["Editor Pick"],
    stockStatus: "low-stock",
    priceCents: 5400,
    rating: 4.7,
    reviewCount: 132,
    options: ["Duo", "Gift Box"]
  },
  {
    id: "p4",
    slug: "reset-evening-bundle",
    name: "Reset Evening Bundle",
    shortDescription: "Complete tea, soak, and aroma ritual starter.",
    description:
      "Our full evening routine in one curated bundle. Includes tea, mineral soak, and oil duo with an onboarding card.",
    category: "Bundles",
    image: "/BundlePhoto.png",
    imageAlt: "Wellness products arranged as gift bundle",
    badges: ["Bundle Save 18%"],
    stockStatus: "in-stock",
    priceCents: 8900,
    compareAtCents: 10800,
    rating: 4.9,
    reviewCount: 307,
    options: ["Standard", "Deluxe"]
  },
  {
    id: "p5",
    slug: "silk-sleep-mask",
    name: "Silk Sleep Mask",
    shortDescription: "Breathable mulberry silk eye mask.",
    description:
      "A lightweight silk mask designed for comfort and light blocking without pressure points.",
    category: "Aroma",
    image: "/EyeMask.png",
    imageAlt: "Soft sleep mask on fabric",
    badges: [],
    stockStatus: "in-stock",
    priceCents: 2900,
    rating: 4.5,
    reviewCount: 61,
    options: ["Ivory", "Charcoal"]
  },
  {
    id: "p6",
    slug: "amber-candle-refill",
    name: "Amber Candle Refill",
    shortDescription: "Warm amber scent for evening unwind.",
    description:
      "A refill pod for our ceramic vessel candle line, blended with amber and cedar notes.",
    category: "Bath Rituals",
    image: "/AmberCandle.png",
    imageAlt: "Lit candle in cozy setting",
    badges: ["Refill"],
    stockStatus: "low-stock",
    priceCents: 3200,
    rating: 4.4,
    reviewCount: 45,
    options: ["Single", "2-Pack"]
  },
  {
    id: "p7",
    slug: "calm-nights-tea-tin",
    name: "Calm Nights Tea Tin",
    shortDescription: "Caffeine-free nightly tea in reusable tin.",
    description:
      "Balanced floral and citrus notes in a reusable tin that keeps freshness for 45+ servings.",
    category: "Tea Blends",
    image: "/TeaTin.png",
    imageAlt: "Loose tea in a tin with spoon",
    badges: ["Reusable Tin"],
    stockStatus: "in-stock",
    priceCents: 4100,
    rating: 4.7,
    reviewCount: 188,
    options: ["Tin", "Tin + Refill"]
  },
  {
    id: "p8",
    slug: "starter-gift-box",
    name: "Starter Gift Box",
    shortDescription: "Gift-ready sampler of our top evening products.",
    description:
      "A curated discovery set with premium packaging for gifting or trialing the line.",
    category: "Bundles",
    image: "/StarterBox.png",
    imageAlt: "Gift box with wellness products",
    badges: ["Gift Ready"],
    stockStatus: "out-of-stock",
    priceCents: 6200,
    rating: 4.8,
    reviewCount: 74,
    options: ["Classic Box"]
  }
];

export const promoCodes: Record<string, number> = {
  RESET10: 0.1,
  EVENING15: 0.15
};

export const getProductBySlug = (slug: string) => {
  return products.find((product) => product.slug === slug);
};
