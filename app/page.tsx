import Link from "next/link";
import type { Metadata } from "next";
import { ensureCatalogSeed, getCatalogProducts } from "@/lib/server/catalog";
import { ProductCard } from "@/components/product-card";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Evening Wellness Rituals",
  description:
    "Shop curated tea blends, aroma essentials, and bath rituals designed for calmer nights."
};

export default async function HomePage() {
  await ensureCatalogSeed();
  const featured = (await getCatalogProducts()).slice(0, 4);
  return (
    <div className="mx-auto max-w-6xl space-y-16 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <section className="grid items-center gap-8 rounded-3xl border border-ink-100 bg-white p-7 shadow-soft md:grid-cols-2 md:p-10">
        <div className="space-y-5">
          <p className="text-sm uppercase tracking-[0.18em] text-ink-500">Evening Ritual Essentials</p>
          <h1 className="font-serif text-4xl leading-tight text-ink-900 sm:text-5xl">
            Clean rituals for better nights and calmer mornings.
          </h1>
          <p className="max-w-xl text-base text-ink-700">
            Shop curated tea blends, aroma products, and bath resets designed for a premium nightly routine.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/products">
              <Button size="lg">Shop Collection</Button>
            </Link>
            <Link href="/products?category=Bundles">
              <Button size="lg" variant="secondary">
                Browse Bundles
              </Button>
            </Link>
          </div>
        </div>

        <div className="rounded-2xl bg-brand-50 p-6">
          <h2 className="font-serif text-2xl text-brand-900">Why customers come back</h2>
          <ul className="mt-4 space-y-3 text-sm text-brand-900">
            <li>Free standard shipping over $75</li>
            <li>30-day returns on unopened items</li>
            <li>Small-batch sourcing with refill options</li>
            <li>Fast checkout with Apple Pay and Google Pay UI</li>
          </ul>
        </div>
      </section>

      <section className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-serif text-3xl text-ink-900">Featured Picks</h2>
            <p className="text-sm text-ink-500">Best sellers and high-repeat favorites.</p>
          </div>
          <Link href="/products" className="text-sm font-medium text-ink-900 underline-offset-4 hover:underline">
            View all products
          </Link>
        </div>

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
}
