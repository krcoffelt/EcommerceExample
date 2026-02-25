"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Product } from "@/lib/types";
import { formatCurrency } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useCart } from "@/components/cart-provider";
import { trackEvent } from "@/lib/analytics";

type ProductCardProps = {
  product: Product;
};

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    addToCart(product, product.options[0]);
    trackEvent("add_to_cart", {
      product_id: product.id,
      product_name: product.name,
      quantity: 1,
      value: product.priceCents / 100,
      currency: "USD"
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1100);
  };

  return (
    <article className="group animate-rise overflow-hidden rounded-3xl border border-ink-100 bg-white shadow-panel transition hover:shadow-soft">
      <Link href={`/products/${product.slug}`} className="relative block h-64 overflow-hidden bg-ink-100">
        <Image
          src={product.image}
          alt={product.imageAlt}
          fill
          className="object-cover transition duration-500 group-hover:scale-105"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
      </Link>

      <div className="space-y-3 p-5">
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-serif text-lg text-ink-900">{product.name}</h3>
          {product.badges[0] ? <Badge tone="brand">{product.badges[0]}</Badge> : null}
        </div>

        <p className="text-sm text-ink-500">{product.shortDescription}</p>

        <div className="flex items-center gap-2 text-sm">
          <span className="font-semibold text-ink-900">{formatCurrency(product.priceCents)}</span>
          {product.compareAtCents ? (
            <span className="text-ink-500 line-through">{formatCurrency(product.compareAtCents)}</span>
          ) : null}
        </div>

        <div className="flex gap-2">
          <Button variant="secondary" className="flex-1" onClick={handleAdd} disabled={product.stockStatus === "out-of-stock"}>
            {product.stockStatus === "out-of-stock"
              ? "Out of stock"
              : added
                ? "Added"
                : "Quick add"}
          </Button>
          <Link
            href={`/products/${product.slug}`}
            className="inline-flex h-11 flex-1 items-center justify-center rounded-full border border-ink-300 px-5 text-sm font-medium text-ink-900 hover:border-ink-500"
          >
            View
          </Link>
        </div>
      </div>
    </article>
  );
}
