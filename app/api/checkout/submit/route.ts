import { NextResponse } from "next/server";
import { createPendingOrder, finalizePaidOrder, validateCheckoutPayload } from "@/lib/server/order";
import { stripe } from "@/lib/server/stripe";
import { prisma } from "@/lib/server/prisma";
import { ensureCatalogSeed } from "@/lib/server/catalog";
import { checkRateLimit, getClientIp } from "@/lib/server/rate-limit";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rateLimit = checkRateLimit(`checkout:${ip}`, {
    windowMs: 60_000,
    maxRequests: 18
  });

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        status: "error",
        orderNumber: "",
        error: "Too many checkout attempts. Please wait and try again."
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rateLimit.retryAfterSeconds)
        }
      }
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json(
      {
        status: "error",
        orderNumber: "",
        error: "Invalid JSON payload"
      },
      { status: 400 }
    );
  }

  const parsed = validateCheckoutPayload(payload);

  if (!parsed.success) {
    return NextResponse.json(
      {
        status: "error",
        orderNumber: "",
        error: "Invalid checkout payload",
        details: parsed.error.flatten()
      },
      { status: 400 }
    );
  }

  try {
    await ensureCatalogSeed();
    const order = await createPendingOrder(parsed.data);
    const confirmationToken = order.confirmationToken;

    if (!confirmationToken) {
      throw new Error("Could not generate confirmation token");
    }

    const origin = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

    if (stripe) {
      const session = await stripe.checkout.sessions.create({
        mode: "payment",
        customer_email: order.email,
        success_url: `${origin}/checkout/confirmation?order=${order.orderNumber}&token=${confirmationToken}&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${origin}/checkout?canceled=1`,
        metadata: {
          orderId: order.id,
          orderNumber: order.orderNumber
        },
        line_items: order.items.map((item) => ({
          quantity: item.quantity,
          price_data: {
            currency: "usd",
            unit_amount: item.unitPriceCents,
            product_data: {
              name: item.productName,
              metadata: {
                option: item.optionName
              }
            }
          }
        }))
      });

      await prisma.order.update({
        where: { id: order.id },
        data: { stripeSessionId: session.id }
      });

      return NextResponse.json({
        status: "pending_payment",
        orderNumber: order.orderNumber,
        checkoutUrl: session.url ?? undefined,
        confirmationToken
      });
    }

    await finalizePaidOrder(order.id, null);

    return NextResponse.json({
      status: "confirmed",
      orderNumber: order.orderNumber,
      confirmationToken
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Checkout failed";
    const status =
      message.startsWith("Insufficient inventory") || message.startsWith("Product missing")
        ? 409
        : 500;

    return NextResponse.json(
      {
        status: "error",
        orderNumber: "",
        error: message
      },
      { status }
    );
  }
}
