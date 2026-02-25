import type { Metadata } from "next";
import { ensureCatalogSeed, getCatalogProducts } from "@/lib/server/catalog";
import { ProductsGrid } from "@/components/products-grid";

type ProductsPageProps = {
  searchParams?: {
    query?: string | string[];
    category?: string | string[];
    sort?: string | string[];
  };
};

export const metadata: Metadata = {
  title: "Shop Wellness Products",
  description:
    "Browse tea blends, aroma essentials, bath rituals, and curated bundles for your evening reset routine."
};

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  await ensureCatalogSeed();
  const products = await getCatalogProducts();
  const query = Array.isArray(searchParams?.query)
    ? searchParams?.query[0]
    : searchParams?.query ?? "";
  const category = Array.isArray(searchParams?.category)
    ? searchParams?.category[0]
    : searchParams?.category ?? "all";
  const sortParam = Array.isArray(searchParams?.sort)
    ? searchParams?.sort[0]
    : searchParams?.sort ?? "";

  const initialSort = ["featured", "price-asc", "price-desc", "rating"].includes(sortParam)
    ? (sortParam as "featured" | "price-asc" | "price-desc" | "rating")
    : "featured";

  return (
    <ProductsGrid
      products={products}
      initialQuery={query}
      initialCategory={category}
      initialSort={initialSort}
    />
  );
}
