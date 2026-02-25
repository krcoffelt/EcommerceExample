import { randomBytes } from "crypto";
import { z } from "zod";
import { Order, OrderItem } from "@prisma/client";
import { prisma } from "@/lib/server/prisma";
import {
  formatOrderNumber,
  getCatalogByIds,
  getPromoDiscount,
  getShippingCents,
  getTaxCents
} from "@/lib/server/catalog";

const checkoutSchema = z.object({
  email: z.string().email(),
  fullName: z.string().min(2),
  address: z.string().min(4),
  city: z.string().min(2),
  state: z.string().min(2),
  zip: z.string().min(3),
  shippingMethod: z.enum(["standard", "express"]),
  paymentMethod: z.enum(["card", "apple-pay", "google-pay"]),
  promoCode: z.string().optional(),
  items: z
    .array(
      z.object({
        productId: z.string(),
        option: z.string(),
        quantity: z.number().int().positive().max(10)
      })
    )
    .min(1)
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;

export function validateCheckoutPayload(payload: unknown) {
  return checkoutSchema.safeParse(payload);
}

function createConfirmationToken() {
  return randomBytes(24).toString("hex");
}

function maskEmail(email: string) {
  const [name = "", domain = ""] = email.split("@");
  if (!name || !domain) return "hidden";
  const visible = name.slice(0, 2);
  return `${visible}${"*".repeat(Math.max(name.length - 2, 1))}@${domain}`;
}

export type PublicOrderDTO = {
  orderNumber: string;
  paymentStatus: string;
  shippingMethod: string;
  totalCents: number;
  subtotalCents: number;
  discountCents: number;
  shippingCents: number;
  taxCents: number;
  emailMasked: string;
  createdAt: string;
  items: Array<{
    id: string;
    productName: string;
    optionName: string;
    quantity: number;
    unitPriceCents: number;
  }>;
};

export function toPublicOrderDTO(order: Order & { items: OrderItem[] }): PublicOrderDTO {
  return {
    orderNumber: order.orderNumber,
    paymentStatus: order.paymentStatus,
    shippingMethod: order.shippingMethod,
    totalCents: order.totalCents,
    subtotalCents: order.subtotalCents,
    discountCents: order.discountCents,
    shippingCents: order.shippingCents,
    taxCents: order.taxCents,
    emailMasked: maskEmail(order.email),
    createdAt: order.createdAt.toISOString(),
    items: order.items.map((item) => ({
      id: item.id,
      productName: item.productName,
      optionName: item.optionName,
      quantity: item.quantity,
      unitPriceCents: item.unitPriceCents
    }))
  };
}

export async function priceCheckout(input: CheckoutInput) {
  const products = await getCatalogByIds(input.items.map((item) => item.productId));
  const byId = new Map(products.map((product) => [product.id, product]));

  const normalizedItems = input.items.map((item) => {
    const product = byId.get(item.productId);
    if (!product) {
      throw new Error(`Product missing: ${item.productId}`);
    }

    if (product.stockQuantity < item.quantity) {
      throw new Error(`Insufficient inventory for ${product.name}`);
    }

    return {
      product,
      quantity: item.quantity,
      option: item.option,
      lineTotal: product.priceCents * item.quantity
    };
  });

  const subtotalCents = normalizedItems.reduce((sum, item) => sum + item.lineTotal, 0);
  const discountCents = getPromoDiscount(subtotalCents, input.promoCode);
  const shippingCents = getShippingCents(subtotalCents, discountCents, input.shippingMethod);
  const taxCents = getTaxCents(subtotalCents, discountCents, shippingCents);
  const totalCents = subtotalCents - discountCents + shippingCents + taxCents;

  return {
    normalizedItems,
    subtotalCents,
    discountCents,
    shippingCents,
    taxCents,
    totalCents
  };
}

export async function createPendingOrder(input: CheckoutInput) {
  const pricing = await priceCheckout(input);

  const order = await prisma.order.create({
    data: {
      orderNumber: formatOrderNumber(),
      confirmationToken: createConfirmationToken(),
      email: input.email,
      fullName: input.fullName,
      address: input.address,
      city: input.city,
      state: input.state,
      zip: input.zip,
      shippingMethod: input.shippingMethod,
      paymentMethod: input.paymentMethod,
      paymentStatus: "pending",
      fulfillmentStatus: "unfulfilled",
      subtotalCents: pricing.subtotalCents,
      discountCents: pricing.discountCents,
      shippingCents: pricing.shippingCents,
      taxCents: pricing.taxCents,
      totalCents: pricing.totalCents,
      promoCode: input.promoCode ? input.promoCode.toUpperCase() : null,
      items: {
        create: pricing.normalizedItems.map((item) => ({
          productId: item.product.id,
          productName: item.product.name,
          optionName: item.option,
          quantity: item.quantity,
          unitPriceCents: item.product.priceCents
        }))
      }
    },
    include: {
      items: true
    }
  });

  return order;
}

export async function finalizePaidOrder(orderId: string, stripePaymentId?: string | null) {
  await prisma.$transaction(async (transaction) => {
    const order = await transaction.order.findUnique({
      where: { id: orderId },
      include: { items: true }
    });

    if (!order) {
      throw new Error("Order not found");
    }

    if (order.paymentStatus === "paid") {
      return;
    }

    for (const item of order.items) {
      const product = await transaction.product.findUnique({
        where: { id: item.productId },
        select: { stockQuantity: true, name: true }
      });

      if (!product) {
        throw new Error(`Product missing during finalization: ${item.productId}`);
      }

      if (product.stockQuantity < item.quantity) {
        throw new Error(`Insufficient inventory during finalization for ${product.name}`);
      }

      await transaction.product.update({
        where: { id: item.productId },
        data: {
          stockQuantity: {
            decrement: item.quantity
          }
        }
      });

      await transaction.inventoryLedger.create({
        data: {
          productId: item.productId,
          orderId: order.id,
          delta: -item.quantity,
          reason: "order_paid"
        }
      });
    }

    await transaction.order.update({
      where: { id: order.id },
      data: {
        paymentStatus: "paid",
        stripePaymentId: stripePaymentId ?? undefined
      }
    });
  });
}
