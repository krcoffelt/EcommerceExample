"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useCart } from "@/components/cart-provider";
import { formatCurrency } from "@/lib/format";
import { trackEvent } from "@/lib/analytics";

type PublicOrderLine = {
  id: string;
  quantity: number;
  productName: string;
  optionName: string;
  unitPriceCents: number;
};

type PublicOrder = {
  orderNumber: string;
  paymentStatus: string;
  shippingMethod: "standard" | "express" | string;
  totalCents: number;
  subtotalCents: number;
  discountCents: number;
  shippingCents: number;
  taxCents: number;
  emailMasked: string;
  createdAt: string;
  items: PublicOrderLine[];
};

export default function ConfirmationPage() {
  const params = useSearchParams();
  const orderNumber = params.get("order");
  const token = params.get("token");
  const { clearCart } = useCart();

  const [order, setOrder] = useState<PublicOrder | null>(null);
  const [status, setStatus] = useState<"loading" | "loaded" | "failed">("loading");

  useEffect(() => {
    if (!orderNumber || !token) {
      setStatus("failed");
      return;
    }

    let cancelled = false;

    const loadOrder = async () => {
      try {
        const response = await fetch(
          `/api/orders/${encodeURIComponent(orderNumber)}?token=${encodeURIComponent(token)}`,
          { cache: "no-store" }
        );

        if (!response.ok) {
          if (!cancelled) {
            setStatus("failed");
          }
          return;
        }

        const payload = (await response.json()) as { order: PublicOrder };
        if (!cancelled) {
          setOrder(payload.order);
          setStatus("loaded");
          clearCart();
        }
      } catch {
        if (!cancelled) {
          setStatus("failed");
        }
      }
    };

    void loadOrder();

    return () => {
      cancelled = true;
    };
  }, [clearCart, orderNumber, token]);

  useEffect(() => {
    if (status === "loaded" && order) {
      trackEvent("purchase_confirmed", {
        value: order.totalCents / 100,
        currency: "USD",
        order_number: order.orderNumber,
        payment_status: order.paymentStatus
      });
    }
  }, [order, status]);

  const heading = useMemo(() => {
    if (!order) return "Order confirmation";
    return order.paymentStatus === "paid" ? "Order confirmed" : "Payment processing";
  }, [order]);

  const orderCode = orderNumber ?? "ER-UNKNOWN";

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-12 sm:px-6 lg:px-8">
      <section className="rounded-3xl border border-ink-100 bg-white p-7 shadow-soft">
        <p className="text-sm uppercase tracking-[0.18em] text-brand-700">{heading}</p>
        <h1 className="mt-2 font-serif text-4xl text-ink-900">Thanks for your order.</h1>
        <p className="mt-3 text-ink-700">Your confirmation number is {orderCode}.</p>

        {status === "loading" ? (
          <div className="mt-6 rounded-2xl bg-ink-50 p-4 text-sm text-ink-700">
            Finalizing your receipt...
          </div>
        ) : null}

        {status === "failed" ? (
          <div className="mt-6 rounded-2xl bg-red-50 p-4 text-sm text-red-700">
            We could not load this order. Verify your confirmation link or contact support.
          </div>
        ) : null}

        {order ? (
          <div className="mt-6 space-y-4 rounded-2xl bg-ink-50 p-4">
            <p className="text-sm text-ink-700">Receipt sent to {order.emailMasked}</p>
            <p className="text-sm text-ink-700">Payment status: {order.paymentStatus}</p>
            <p className="text-sm text-ink-700">
              Shipping: {order.shippingMethod === "standard" ? "Standard" : "Express"}
            </p>

            <ol className="space-y-2 rounded-2xl border border-ink-200 bg-white p-3 text-sm text-ink-700">
              <li>1. Order received</li>
              <li>
                2. {order.paymentStatus === "paid" ? "Payment complete" : "Payment processing"}
              </li>
              <li>3. Preparing shipment</li>
            </ol>

            <ul className="space-y-2 border-t border-ink-200 pt-3 text-sm text-ink-700">
              {order.items.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-4">
                  <span>
                    {item.productName} ({item.optionName}) x {item.quantity}
                  </span>
                  <span>{formatCurrency(item.unitPriceCents * item.quantity)}</span>
                </li>
              ))}
            </ul>

            <div className="space-y-1 border-t border-ink-200 pt-3 text-sm text-ink-700">
              <div className="flex items-center justify-between">
                <span>Subtotal</span>
                <span>{formatCurrency(order.subtotalCents)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Discount</span>
                <span>-{formatCurrency(order.discountCents)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Shipping</span>
                <span>{order.shippingCents === 0 ? "Free" : formatCurrency(order.shippingCents)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Tax</span>
                <span>{formatCurrency(order.taxCents)}</span>
              </div>
              <div className="flex items-center justify-between border-t border-ink-200 pt-2 text-sm font-semibold text-ink-900">
                <span>Order total</span>
                <span>{formatCurrency(order.totalCents)}</span>
              </div>
            </div>
          </div>
        ) : null}

        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/products">
            <Button>Continue shopping</Button>
          </Link>
          <Link href="/">
            <Button variant="secondary">Back home</Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
