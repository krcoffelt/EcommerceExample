import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const products = [
  {
    slug: "moonlight-herbal-kit",
    name: "Moonlight Herbal Kit",
    shortDesc: "Lavender chamomile tea blend with evening reset guide.",
    description:
      "A calming tea ritual with organic lavender, chamomile, and lemon balm. Designed for nightly wind-down and better sleep consistency.",
    category: "Tea Blends",
    image:
      "https://images.unsplash.com/photo-1464306076886-da185f6a9d05?auto=format&fit=crop&w=1200&q=80",
    imageAlt: "Tea set with herbs on a wooden table",
    badges: JSON.stringify(["Best Seller"]),
    stockStatus: "in-stock",
    stockQuantity: 24,
    priceCents: 4800,
    compareAtCents: 5600,
    rating: 4.8,
    reviewCount: 214,
    options: JSON.stringify(["One-Time", "2-Pack"])
  },
  {
    slug: "cedar-soak-refill",
    name: "Cedar Soak Refill",
    shortDesc: "Mineral-rich bath soak refill pouch.",
    description:
      "A mineral and cedar infused bath soak for muscle release and stress reset. Designed as a refill for low-waste routines.",
    category: "Bath Rituals",
    image:
      "https://images.unsplash.com/photo-1607619056574-7b8d3ee536b2?auto=format&fit=crop&w=1200&q=80",
    imageAlt: "Bath salts and natural ingredients",
    badges: JSON.stringify(["Low Waste"]),
    stockStatus: "in-stock",
    stockQuantity: 24,
    priceCents: 3600,
    compareAtCents: null,
    rating: 4.6,
    reviewCount: 98,
    options: JSON.stringify(["Single", "3-Pack"])
  },
  {
    slug: "night-oil-duo",
    name: "Night Oil Duo",
    shortDesc: "Aromatherapy roll-on pair for sleep and recovery.",
    description:
      "Two essential oil roll-ons crafted for evening focus release and deep rest. Pocket-sized and TSA-friendly.",
    category: "Aroma",
    image:
      "https://images.unsplash.com/photo-1600618528240-fb9fc964b853?auto=format&fit=crop&w=1200&q=80",
    imageAlt: "Essential oil bottles on neutral fabric",
    badges: JSON.stringify(["Editor Pick"]),
    stockStatus: "low-stock",
    stockQuantity: 4,
    priceCents: 5400,
    compareAtCents: null,
    rating: 4.7,
    reviewCount: 132,
    options: JSON.stringify(["Duo", "Gift Box"])
  },
  {
    slug: "reset-evening-bundle",
    name: "Reset Evening Bundle",
    shortDesc: "Complete tea, soak, and aroma ritual starter.",
    description:
      "Our full evening routine in one curated bundle. Includes tea, mineral soak, and oil duo with an onboarding card.",
    category: "Bundles",
    image:
      "https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=1200&q=80",
    imageAlt: "Wellness products arranged as gift bundle",
    badges: JSON.stringify(["Bundle Save 18%"]),
    stockStatus: "in-stock",
    stockQuantity: 24,
    priceCents: 8900,
    compareAtCents: 10800,
    rating: 4.9,
    reviewCount: 307,
    options: JSON.stringify(["Standard", "Deluxe"])
  },
  {
    slug: "silk-sleep-mask",
    name: "Silk Sleep Mask",
    shortDesc: "Breathable mulberry silk eye mask.",
    description:
      "A lightweight silk mask designed for comfort and light blocking without pressure points.",
    category: "Aroma",
    image:
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1200&q=80",
    imageAlt: "Soft sleep mask on fabric",
    badges: JSON.stringify([]),
    stockStatus: "in-stock",
    stockQuantity: 24,
    priceCents: 2900,
    compareAtCents: null,
    rating: 4.5,
    reviewCount: 61,
    options: JSON.stringify(["Ivory", "Charcoal"])
  },
  {
    slug: "amber-candle-refill",
    name: "Amber Candle Refill",
    shortDesc: "Warm amber scent for evening unwind.",
    description:
      "A refill pod for our ceramic vessel candle line, blended with amber and cedar notes.",
    category: "Bath Rituals",
    image:
      "https://images.unsplash.com/photo-1602524810170-3c6ab9eb6f39?auto=format&fit=crop&w=1200&q=80",
    imageAlt: "Lit candle in cozy setting",
    badges: JSON.stringify(["Refill"]),
    stockStatus: "low-stock",
    stockQuantity: 4,
    priceCents: 3200,
    compareAtCents: null,
    rating: 4.4,
    reviewCount: 45,
    options: JSON.stringify(["Single", "2-Pack"])
  },
  {
    slug: "calm-nights-tea-tin",
    name: "Calm Nights Tea Tin",
    shortDesc: "Caffeine-free nightly tea in reusable tin.",
    description:
      "Balanced floral and citrus notes in a reusable tin that keeps freshness for 45+ servings.",
    category: "Tea Blends",
    image:
      "https://images.unsplash.com/photo-1597481499750-3e6b22637e12?auto=format&fit=crop&w=1200&q=80",
    imageAlt: "Loose tea in a tin with spoon",
    badges: JSON.stringify(["Reusable Tin"]),
    stockStatus: "in-stock",
    stockQuantity: 24,
    priceCents: 4100,
    compareAtCents: null,
    rating: 4.7,
    reviewCount: 188,
    options: JSON.stringify(["Tin", "Tin + Refill"])
  },
  {
    slug: "starter-gift-box",
    name: "Starter Gift Box",
    shortDesc: "Gift-ready sampler of our top evening products.",
    description:
      "A curated discovery set with premium packaging for gifting or trialing the line.",
    category: "Bundles",
    image:
      "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=80",
    imageAlt: "Gift box with wellness products",
    badges: JSON.stringify(["Gift Ready"]),
    stockStatus: "out-of-stock",
    stockQuantity: 0,
    priceCents: 6200,
    compareAtCents: null,
    rating: 4.8,
    reviewCount: 74,
    options: JSON.stringify(["Classic Box"])
  }
];

async function main() {
  const count = await prisma.product.count();
  if (count > 0) return;

  await prisma.product.createMany({
    data: products
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    // eslint-disable-next-line no-console
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
