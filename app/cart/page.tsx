"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/components/cart-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatCurrency } from "@/lib/format";

export default function CartPage() {
  const {
    items,
    subtotalCents,
    promoCode,
    promoMessage,
    promoDiscountCents,
    shippingCents,
    taxCents,
    totalCents,
    updateQuantity,
    removeItem,
    applyPromo
  } = useCart();

  const [code, setCode] = useState(promoCode);
  const freeShippingRemaining = Math.max(7500 - (subtotalCents - promoDiscountCents), 0);

  if (!items.length) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center gap-4 px-4 text-center">
        <h1 className="font-serif text-4xl text-ink-900">Your cart is empty</h1>
        <p className="text-ink-500">Add a few products to begin your evening routine.</p>
        <Link href="/products">
          <Button>Start shopping</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1.3fr,0.7fr] lg:px-8 lg:py-14">
      <section className="space-y-4">
        <h1 className="font-serif text-4xl text-ink-900">Cart</h1>

        <div className="space-y-3">
          {items.map((item) => (
            <article
              key={item.id}
              className="grid grid-cols-[100px,1fr] gap-4 rounded-3xl border border-ink-100 bg-white p-4 shadow-panel"
            >
              <div className="relative h-24 overflow-hidden rounded-2xl bg-ink-100">
                <Image src={item.image} alt={item.productName} fill className="object-cover" sizes="100px" />
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h2 className="font-medium text-ink-900">{item.productName}</h2>
                    <p className="text-sm text-ink-500">{item.option}</p>
                  </div>
                  <p className="font-semibold text-ink-900">{formatCurrency(item.priceCents * item.quantity)}</p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <label className="text-sm text-ink-500">Qty</label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={item.quantity}
                    onChange={(event) => {
                      const parsed = Number.parseInt(event.target.value, 10);
                      updateQuantity(item.id, Number.isNaN(parsed) ? 1 : parsed);
                    }}
                    className="h-9 w-16 rounded-xl border border-ink-300 px-2 text-sm"
                  />
                  <button
                    onClick={() => removeItem(item.id)}
                    className="text-sm text-ink-500 underline-offset-4 hover:text-ink-900 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <aside className="h-fit space-y-4 rounded-3xl border border-ink-100 bg-white p-5 shadow-panel">
        <h2 className="font-serif text-2xl text-ink-900">Order Summary</h2>
        {freeShippingRemaining > 0 ? (
          <p className="rounded-xl bg-brand-50 px-3 py-2 text-sm text-brand-900">
            Add {formatCurrency(freeShippingRemaining)} more for free standard shipping.
          </p>
        ) : (
          <p className="rounded-xl bg-brand-50 px-3 py-2 text-sm text-brand-900">
            You have free standard shipping.
          </p>
        )}

        <div className="flex gap-2">
          <Input
            placeholder="Promo code"
            value={code}
            onChange={(event) => setCode(event.target.value)}
          />
          <Button variant="secondary" onClick={() => applyPromo(code)}>
            Apply
          </Button>
        </div>
        {promoMessage ? (
          <p className="rounded-xl bg-ink-50 px-3 py-2 text-sm text-ink-700">{promoMessage}</p>
        ) : null}

        <dl className="space-y-2 text-sm">
          <div className="flex items-center justify-between text-ink-700">
            <dt>Subtotal</dt>
            <dd>{formatCurrency(subtotalCents)}</dd>
          </div>
          <div className="flex items-center justify-between text-ink-700">
            <dt>Discount</dt>
            <dd>-{formatCurrency(promoDiscountCents)}</dd>
          </div>
          <div className="flex items-center justify-between text-ink-700">
            <dt>Shipping</dt>
            <dd>{shippingCents === 0 ? "Free" : formatCurrency(shippingCents)}</dd>
          </div>
          <div className="flex items-center justify-between text-ink-700">
            <dt>Estimated tax</dt>
            <dd>{formatCurrency(taxCents)}</dd>
          </div>
          <div className="my-2 border-t border-ink-100" />
          <div className="flex items-center justify-between text-base font-semibold text-ink-900">
            <dt>Total</dt>
            <dd>{formatCurrency(totalCents)}</dd>
          </div>
        </dl>

        <Link href="/checkout" className="block">
          <Button fullWidth size="lg">
            Proceed to checkout
          </Button>
        </Link>
      </aside>
    </div>
  );
}
