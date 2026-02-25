"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { Product } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/format";
import { useCart } from "@/components/cart-provider";
import { trackEvent } from "@/lib/analytics";

type ProductDetailProps = {
  product: Product;
};

export function ProductDetail({ product }: ProductDetailProps) {
  const { addToCart, subtotalCents, promoDiscountCents } = useCart();
  const [option, setOption] = useState(product.options[0]);
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    trackEvent("view_product", {
      product_id: product.id,
      product_name: product.name,
      value: product.priceCents / 100,
      currency: "USD"
    });
  }, [product.id, product.name, product.priceCents]);

  const freeShippingRemaining = useMemo(() => {
    const projectedSubtotal = subtotalCents - promoDiscountCents + product.priceCents * quantity;
    return Math.max(7500 - projectedSubtotal, 0);
  }, [product.priceCents, promoDiscountCents, quantity, subtotalCents]);

  const handleAdd = () => {
    addToCart(product, option, quantity);
    trackEvent("add_to_cart", {
      product_id: product.id,
      product_name: product.name,
      quantity,
      value: (product.priceCents * quantity) / 100,
      currency: "USD"
    });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  const ctaText =
    product.stockStatus === "out-of-stock"
      ? "Currently unavailable"
      : justAdded
        ? "Added to cart"
        : "Add to cart";

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 pb-24 pt-10 sm:px-6 lg:grid-cols-2 lg:px-8 lg:pb-14 lg:pt-14">
      <div className="relative h-[420px] overflow-hidden rounded-3xl border border-ink-100 bg-white shadow-soft sm:h-[540px]">
        <Image
          src={product.image}
          alt={product.imageAlt}
          fill
          className="object-cover"
          sizes="(max-width: 1024px) 100vw, 50vw"
          priority
        />
      </div>

      <section className="space-y-5 rounded-3xl border border-ink-100 bg-white p-6 shadow-panel">
        <p className="text-xs uppercase tracking-[0.2em] text-ink-500">{product.category}</p>
        <h1 className="font-serif text-4xl text-ink-900">{product.name}</h1>

        <div className="flex flex-wrap items-center gap-2">
          {product.badges.map((badge) => (
            <Badge key={badge} tone="brand">
              {badge}
            </Badge>
          ))}
          {product.stockStatus === "low-stock" ? <Badge tone="danger">Low stock</Badge> : null}
          {product.stockStatus === "out-of-stock" ? <Badge tone="danger">Out of stock</Badge> : null}
        </div>

        <div className="flex items-center gap-3">
          <p className="text-2xl font-semibold text-ink-900">{formatCurrency(product.priceCents)}</p>
          {product.compareAtCents ? (
            <p className="text-sm text-ink-500 line-through">{formatCurrency(product.compareAtCents)}</p>
          ) : null}
        </div>

        <p className="text-ink-700">{product.description}</p>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block space-y-2 text-sm text-ink-700">
            Select option
            <select
              value={option}
              onChange={(event) => setOption(event.target.value)}
              className="h-11 w-full rounded-2xl border border-ink-300 px-3 text-sm text-ink-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
            >
              {product.options.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-2 text-sm text-ink-700">
            Quantity
            <input
              type="number"
              min={1}
              max={10}
              value={quantity}
              onChange={(event) => {
                const parsed = Number.parseInt(event.target.value, 10);
                setQuantity(Number.isNaN(parsed) ? 1 : Math.max(1, Math.min(parsed, 10)));
              }}
              className="h-11 w-full rounded-2xl border border-ink-300 px-3 text-sm text-ink-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
            />
          </label>
        </div>

        <Button
          fullWidth
          size="lg"
          onClick={handleAdd}
          disabled={product.stockStatus === "out-of-stock"}
        >
          {ctaText}
        </Button>

        <div className="rounded-2xl bg-brand-50 p-4 text-sm text-brand-900">
          {freeShippingRemaining > 0
            ? `Add ${formatCurrency(freeShippingRemaining)} more for free standard shipping.`
            : "You have free standard shipping."}
        </div>

        <div className="grid gap-2 rounded-2xl border border-ink-200 bg-white p-4 text-sm text-ink-700 sm:grid-cols-3">
          <p>Standard delivery 3-5 days</p>
          <p>30-day returns</p>
          <p>Secure payment processing</p>
        </div>
      </section>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-ink-200 bg-white/95 p-3 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <div>
            <p className="text-xs text-ink-500">{product.name}</p>
            <p className="text-sm font-semibold text-ink-900">{formatCurrency(product.priceCents)}</p>
          </div>
          <Button onClick={handleAdd} disabled={product.stockStatus === "out-of-stock"}>
            {ctaText}
          </Button>
        </div>
      </div>
    </div>
  );
}
