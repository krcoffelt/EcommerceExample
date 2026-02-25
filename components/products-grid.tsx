"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Product } from "@/lib/types";
import { ProductCard } from "@/components/product-card";
import { Input } from "@/components/ui/input";

type ProductsGridProps = {
  products: Product[];
  initialQuery?: string;
  initialCategory?: string;
  initialSort?: SortOption;
};

type SortOption = "featured" | "price-asc" | "price-desc" | "rating";

export function ProductsGrid({
  products,
  initialQuery = "",
  initialCategory = "all",
  initialSort = "featured"
}: ProductsGridProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState<string>(initialCategory);
  const [sort, setSort] = useState<SortOption>(initialSort);

  const categories = useMemo(() => {
    return ["all", ...Array.from(new Set(products.map((item) => item.category)))];
  }, [products]);

  useEffect(() => {
    if (!categories.includes(category)) {
      setCategory("all");
    }
  }, [categories, category]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (query.trim()) params.set("query", query.trim());
    if (category !== "all") params.set("category", category);
    if (sort !== "featured") params.set("sort", sort);

    const queryString = params.toString();
    const target = queryString ? `${pathname}?${queryString}` : pathname;
    router.replace(target, { scroll: false });
  }, [category, pathname, query, router, sort]);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    let output = products.filter((product) => {
      const matchesCategory = category === "all" ? true : product.category === category;
      const matchesQuery =
        normalized.length === 0
          ? true
          : `${product.name} ${product.shortDescription}`.toLowerCase().includes(normalized);

      return matchesCategory && matchesQuery;
    });

    switch (sort) {
      case "price-asc":
        output = [...output].sort((a, b) => a.priceCents - b.priceCents);
        break;
      case "price-desc":
        output = [...output].sort((a, b) => b.priceCents - a.priceCents);
        break;
      case "rating":
        output = [...output].sort((a, b) => b.rating - a.rating);
        break;
      default:
        break;
    }

    return output;
  }, [category, products, query, sort]);

  return (
    <section className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <header className="space-y-2">
        <p className="text-sm uppercase tracking-[0.18em] text-ink-500">Shop</p>
        <h1 className="font-serif text-4xl text-ink-900">All Products</h1>
      </header>

      <div className="grid gap-3 rounded-3xl border border-ink-100 bg-white p-4 shadow-panel md:grid-cols-3">
        <Input
          aria-label="Search products"
          placeholder="Search products"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />

        <label className="flex h-11 items-center gap-2 rounded-2xl border border-ink-300 bg-white px-3 text-sm text-ink-700">
          Category
          <select
            className="w-full bg-transparent text-sm text-ink-900 focus:outline-none"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item === "all" ? "All Categories" : item}
              </option>
            ))}
          </select>
        </label>

        <label className="flex h-11 items-center gap-2 rounded-2xl border border-ink-300 bg-white px-3 text-sm text-ink-700">
          Sort
          <select
            className="w-full bg-transparent text-sm text-ink-900 focus:outline-none"
            value={sort}
            onChange={(event) => setSort(event.target.value as SortOption)}
          >
            <option value="featured">Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </label>
      </div>

      {filtered.length ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-ink-300 bg-white p-10 text-center text-ink-500">
          No products matched this filter. Try a broader search.
        </div>
      )}
    </section>
  );
}
