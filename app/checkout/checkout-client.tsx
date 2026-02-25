"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { useCart } from "@/components/cart-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatCurrency } from "@/lib/format";
import { trackEvent } from "@/lib/analytics";

type CheckoutField = "email" | "fullName" | "address" | "city" | "state" | "zip";

type FieldErrors = Partial<Record<CheckoutField, string>>;

type SubmitResponse = {
  status: "pending_payment" | "confirmed" | "error";
  orderNumber: string;
  checkoutUrl?: string;
  confirmationToken?: string;
  error?: string;
};

function validateFields(values: Record<CheckoutField, string>): FieldErrors {
  const errors: FieldErrors = {};

  if (!values.email.trim() || !values.email.includes("@")) {
    errors.email = "Enter a valid email address.";
  }

  if (values.fullName.trim().length < 2) {
    errors.fullName = "Enter your full name.";
  }

  if (values.address.trim().length < 4) {
    errors.address = "Enter a valid street address.";
  }

  if (values.city.trim().length < 2) {
    errors.city = "Enter your city.";
  }

  if (values.state.trim().length < 2) {
    errors.state = "Enter a valid state.";
  }

  if (!/^\d{5}(-\d{4})?$/.test(values.zip.trim())) {
    errors.zip = "Enter a valid ZIP code.";
  }

  return errors;
}

export default function CheckoutPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    items,
    promoCode,
    subtotalCents,
    promoDiscountCents,
    shippingCents,
    taxCents,
    totalCents,
    shippingMethod,
    setShippingMethod,
    clearCart
  } = useCart();

  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [zip, setZip] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"card" | "apple-pay" | "google-pay">("card");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [showCanceledBanner, setShowCanceledBanner] = useState(false);

  useEffect(() => {
    if (searchParams.get("canceled")) {
      setShowCanceledBanner(true);
      setError("Stripe checkout was canceled. Your cart is still saved.");
    }
  }, [searchParams]);

  const values = useMemo(
    () => ({
      email,
      fullName,
      address,
      city,
      state,
      zip
    }),
    [address, city, email, fullName, state, zip]
  );

  if (!items.length) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center gap-4 px-4 text-center">
        <h1 className="font-serif text-4xl text-ink-900">No items to check out</h1>
        <p className="text-ink-500">Add products to your cart before checking out.</p>
        <Link href="/products">
          <Button>Go to shop</Button>
        </Link>
      </div>
    );
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    const nextErrors = validateFields(values);
    setFieldErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      setError("Please fix the highlighted fields.");
      return;
    }

    setError("");
    setIsSubmitting(true);

    trackEvent("begin_checkout", {
      value: totalCents / 100,
      currency: "USD",
      item_count: items.length
    });

    try {
      const response = await fetch("/api/checkout/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          fullName,
          address,
          city,
          state,
          zip,
          shippingMethod,
          paymentMethod,
          promoCode,
          items: items.map((item) => ({
            productId: item.productId,
            option: item.option,
            quantity: item.quantity
          }))
        })
      });

      const data = (await response.json()) as SubmitResponse;

      if (!response.ok || data.status === "error" || !data.orderNumber) {
        setError(data.error ?? "Checkout failed. Please try again.");
        setIsSubmitting(false);
        return;
      }

      if (data.checkoutUrl) {
        trackEvent("checkout_redirect", {
          value: totalCents / 100,
          currency: "USD",
          order_number: data.orderNumber
        });
        window.location.href = data.checkoutUrl;
        return;
      }

      clearCart();
      const tokenQuery = data.confirmationToken
        ? `&token=${encodeURIComponent(data.confirmationToken)}`
        : "";
      router.push(`/checkout/confirmation?order=${data.orderNumber}${tokenQuery}`);
    } catch {
      setError("Checkout request failed. Please retry.");
      setIsSubmitting(false);
    }
  };

  const freeShippingRemaining = Math.max(7500 - (subtotalCents - promoDiscountCents), 0);

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1.2fr,0.8fr] lg:px-8 lg:py-14">
      <form
        className="space-y-5 rounded-3xl border border-ink-100 bg-white p-5 shadow-panel sm:p-6"
        onSubmit={handleSubmit}
      >
        <div>
          <p className="text-sm uppercase tracking-[0.16em] text-ink-500">Checkout</p>
          <h1 className="font-serif text-4xl text-ink-900">Secure payment</h1>
        </div>

        {showCanceledBanner ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
            Checkout was canceled. Your cart is saved and ready to continue.
            <div className="mt-2 flex gap-2">
              <Link href="/cart" className="font-medium underline-offset-4 hover:underline">
                Review cart
              </Link>
              <button
                type="button"
                className="font-medium underline-offset-4 hover:underline"
                onClick={() => setShowCanceledBanner(false)}
              >
                Dismiss
              </button>
            </div>
          </div>
        ) : null}

        <fieldset className="grid gap-3 sm:grid-cols-2" disabled={isSubmitting}>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-sm text-ink-700">Email</label>
            <Input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
            {fieldErrors.email ? <p className="mt-1 text-xs text-red-700">{fieldErrors.email}</p> : null}
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-sm text-ink-700">Full name</label>
            <Input
              autoComplete="name"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              required
            />
            {fieldErrors.fullName ? (
              <p className="mt-1 text-xs text-red-700">{fieldErrors.fullName}</p>
            ) : null}
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-sm text-ink-700">Address</label>
            <Input
              autoComplete="address-line1"
              value={address}
              onChange={(event) => setAddress(event.target.value)}
              required
            />
            {fieldErrors.address ? <p className="mt-1 text-xs text-red-700">{fieldErrors.address}</p> : null}
          </div>
          <div>
            <label className="mb-1 block text-sm text-ink-700">City</label>
            <Input
              autoComplete="address-level2"
              value={city}
              onChange={(event) => setCity(event.target.value)}
              required
            />
            {fieldErrors.city ? <p className="mt-1 text-xs text-red-700">{fieldErrors.city}</p> : null}
          </div>
          <div>
            <label className="mb-1 block text-sm text-ink-700">State</label>
            <Input
              autoComplete="address-level1"
              value={state}
              onChange={(event) => setState(event.target.value)}
              required
            />
            {fieldErrors.state ? <p className="mt-1 text-xs text-red-700">{fieldErrors.state}</p> : null}
          </div>
          <div>
            <label className="mb-1 block text-sm text-ink-700">ZIP code</label>
            <Input
              autoComplete="postal-code"
              value={zip}
              onChange={(event) => setZip(event.target.value)}
              required
            />
            {fieldErrors.zip ? <p className="mt-1 text-xs text-red-700">{fieldErrors.zip}</p> : null}
          </div>
        </fieldset>

        <fieldset className="space-y-2" disabled={isSubmitting}>
          <legend className="text-sm font-medium text-ink-900">Shipping method</legend>
          <label className="flex items-center justify-between rounded-2xl border border-ink-200 p-3 text-sm">
            <span>Standard (3-5 days)</span>
            <input
              type="radio"
              name="shipping"
              checked={shippingMethod === "standard"}
              onChange={() => setShippingMethod("standard")}
            />
          </label>
          <label className="flex items-center justify-between rounded-2xl border border-ink-200 p-3 text-sm">
            <span>Express (1-2 days)</span>
            <input
              type="radio"
              name="shipping"
              checked={shippingMethod === "express"}
              onChange={() => setShippingMethod("express")}
            />
          </label>
        </fieldset>

        <fieldset className="space-y-2" disabled={isSubmitting}>
          <legend className="text-sm font-medium text-ink-900">Payment</legend>
          <label className="flex items-center justify-between rounded-2xl border border-ink-200 p-3 text-sm">
            <span>Card</span>
            <input
              type="radio"
              name="payment"
              checked={paymentMethod === "card"}
              onChange={() => setPaymentMethod("card")}
            />
          </label>
          <label className="flex items-center justify-between rounded-2xl border border-ink-200 p-3 text-sm">
            <span>Apple Pay</span>
            <input
              type="radio"
              name="payment"
              checked={paymentMethod === "apple-pay"}
              onChange={() => setPaymentMethod("apple-pay")}
            />
          </label>
          <label className="flex items-center justify-between rounded-2xl border border-ink-200 p-3 text-sm">
            <span>Google Pay</span>
            <input
              type="radio"
              name="payment"
              checked={paymentMethod === "google-pay"}
              onChange={() => setPaymentMethod("google-pay")}
            />
          </label>
        </fieldset>

        {error ? <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}

        <Button type="submit" fullWidth size="lg" disabled={isSubmitting}>
          {isSubmitting ? "Redirecting to secure payment..." : `Pay ${formatCurrency(totalCents)}`}
        </Button>
      </form>

      <aside className="h-fit space-y-4 rounded-3xl border border-ink-100 bg-white p-5 shadow-panel">
        <h2 className="font-serif text-2xl text-ink-900">Order summary</h2>
        {freeShippingRemaining > 0 ? (
          <p className="rounded-xl bg-brand-50 px-3 py-2 text-sm text-brand-900">
            Add {formatCurrency(freeShippingRemaining)} more for free standard shipping.
          </p>
        ) : (
          <p className="rounded-xl bg-brand-50 px-3 py-2 text-sm text-brand-900">
            You have free standard shipping.
          </p>
        )}
        <dl className="space-y-2 text-sm">
          <div className="flex items-center justify-between text-ink-700">
            <dt>Items</dt>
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
            <dt>Tax</dt>
            <dd>{formatCurrency(taxCents)}</dd>
          </div>
          <div className="my-2 border-t border-ink-100" />
          <div className="flex items-center justify-between text-base font-semibold text-ink-900">
            <dt>Total</dt>
            <dd>{formatCurrency(totalCents)}</dd>
          </div>
        </dl>
      </aside>
    </div>
  );
}
