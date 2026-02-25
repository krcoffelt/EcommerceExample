import { NextResponse } from "next/server";
import Stripe from "stripe";
import { stripe } from "@/lib/server/stripe";
import { finalizePaidOrder } from "@/lib/server/order";
import { prisma } from "@/lib/server/prisma";

export async function POST(request: Request) {
  if (!stripe || !process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json({ error: "Stripe webhook is not configured" }, { status: 400 });
  }

  const body = await request.text();
  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Invalid webhook signature"
      },
      { status: 400 }
    );
  }

  if (event.type === "checkout.session.completed") {
    const existing = await prisma.webhookEvent.findUnique({
      where: { providerEventId: event.id }
    });

    if (existing?.status === "processed") {
      // eslint-disable-next-line no-console
      console.info("[stripe-webhook] duplicate event ignored", { eventId: event.id });
      return NextResponse.json({ received: true, duplicate: true });
    }

    if (!existing) {
      await prisma.webhookEvent.create({
        data: {
          provider: "stripe",
          providerEventId: event.id,
          type: event.type,
          status: "processing"
        }
      });
    }

    try {
      const session = event.data.object as Stripe.Checkout.Session;
      const orderId = session.metadata?.orderId;

      if (orderId) {
        await finalizePaidOrder(orderId, session.payment_intent?.toString());
      }

      await prisma.webhookEvent.update({
        where: { providerEventId: event.id },
        data: { status: "processed", processedAt: new Date() }
      });

      // eslint-disable-next-line no-console
      console.info("[stripe-webhook] processed", {
        eventId: event.id,
        type: event.type,
        orderId
      });
    } catch (error) {
      await prisma.webhookEvent.update({
        where: { providerEventId: event.id },
        data: { status: "failed", processedAt: new Date() }
      });

      // eslint-disable-next-line no-console
      console.error("[stripe-webhook] processing failed", {
        eventId: event.id,
        message: error instanceof Error ? error.message : "unknown_error"
      });
      return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
    }
  }

  return NextResponse.json({ received: true });
}
