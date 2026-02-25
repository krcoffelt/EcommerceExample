import { Prisma } from "@prisma/client";
import { products as seededProducts, promoCodes } from "@/data/products";
import { prisma } from "@/lib/server/prisma";

export type CatalogProduct = {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  description: string;
  category: string;
  image: string;
  imageAlt: string;
  badges: string[];
  stockStatus: "in-stock" | "low-stock" | "out-of-stock";
  stockQuantity: number;
  priceCents: number;
  compareAtCents?: number;
  rating: number;
  reviewCount: number;
  options: string[];
};

const mapStockStatus = (quantity: number): CatalogProduct["stockStatus"] => {
  if (quantity <= 0) return "out-of-stock";
  if (quantity <= 5) return "low-stock";
  return "in-stock";
};

const parseArray = (value: string) => {
  try {
    return JSON.parse(value) as string[];
  } catch {
    return [];
  }
};

export async function getCatalogProducts(): Promise<CatalogProduct[]> {
  try {
    const dbProducts = await prisma.product.findMany({ where: { isActive: true } });

    if (dbProducts.length > 0) {
      return dbProducts.map((product) => ({
        id: product.id,
        slug: product.slug,
        name: product.name,
        shortDescription: product.shortDesc,
        description: product.description,
        category: product.category,
        image: product.image,
        imageAlt: product.imageAlt,
        badges: parseArray(product.badges),
        stockStatus: mapStockStatus(product.stockQuantity),
        stockQuantity: product.stockQuantity,
        priceCents: product.priceCents,
        compareAtCents: product.compareAtCents ?? undefined,
        rating: product.rating,
        reviewCount: product.reviewCount,
        options: parseArray(product.options)
      }));
    }
  } catch {
    // Fallback to static seed data when DB is unavailable.
  }

  return seededProducts.map((product) => ({
    ...product,
    stockQuantity:
      product.stockStatus === "out-of-stock"
        ? 0
        : product.stockStatus === "low-stock"
          ? 4
          : 24
  }));
}

export async function getCatalogProductBySlug(slug: string) {
  const products = await getCatalogProducts();
  return products.find((product) => product.slug === slug);
}

export async function getCatalogByIds(ids: string[]) {
  const products = await getCatalogProducts();
  const index = new Map(products.map((product) => [product.id, product]));
  return ids.map((id) => index.get(id)).filter(Boolean) as CatalogProduct[];
}

export function getPromoDiscount(subtotalCents: number, promoCode?: string) {
  if (!promoCode) return 0;
  const rate = promoCodes[promoCode.trim().toUpperCase()];
  if (!rate) return 0;
  return Math.round(subtotalCents * rate);
}

export function getShippingCents(subtotalCents: number, discountCents: number, shippingMethod: string) {
  if (shippingMethod === "express") return 1499;
  if (subtotalCents - discountCents >= 7500) return 0;
  return 799;
}

export function getTaxCents(subtotalCents: number, discountCents: number, shippingCents: number) {
  const taxable = Math.max(subtotalCents - discountCents + shippingCents, 0);
  return Math.round(taxable * 0.0725);
}

export function formatOrderNumber() {
  return `ER-${Math.floor(100000 + Math.random() * 900000)}`;
}

export async function ensureCatalogSeed() {
  try {
    const count = await prisma.product.count();
    if (count > 0) return;

    const records: Prisma.ProductCreateManyInput[] = seededProducts.map((product) => ({
      slug: product.slug,
      name: product.name,
      shortDesc: product.shortDescription,
      description: product.description,
      category: product.category,
      image: product.image,
      imageAlt: product.imageAlt,
      badges: JSON.stringify(product.badges),
      stockStatus: product.stockStatus,
      stockQuantity:
        product.stockStatus === "out-of-stock"
          ? 0
          : product.stockStatus === "low-stock"
            ? 4
            : 24,
      priceCents: product.priceCents,
      compareAtCents: product.compareAtCents ?? null,
      rating: product.rating,
      reviewCount: product.reviewCount,
      options: JSON.stringify(product.options),
      isActive: true
    }));

    await prisma.product.createMany({ data: records });
  } catch {
    // DB may not be initialized yet.
  }
}
