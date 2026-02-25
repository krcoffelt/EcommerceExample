import { NextResponse } from "next/server";
import { prisma } from "@/lib/server/prisma";
import { checkRateLimit, getClientIp } from "@/lib/server/rate-limit";
import { toPublicOrderDTO } from "@/lib/server/order";

type RouteContext = {
  params: {
    orderNumber: string;
  };
};

export async function GET(request: Request, context: RouteContext) {
  const ip = getClientIp(request);
  const rateLimit = checkRateLimit(`order-lookup:${ip}`, {
    windowMs: 60_000,
    maxRequests: 30
  });

  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Too many lookup attempts. Please retry shortly." },
      {
        status: 429,
        headers: {
          "Retry-After": String(rateLimit.retryAfterSeconds)
        }
      }
    );
  }

  const requestUrl = new URL(request.url);
  const token = requestUrl.searchParams.get("token");

  if (!token) {
    return NextResponse.json({ error: "Confirmation token is required" }, { status: 400 });
  }

  try {
    const order = await prisma.order.findUnique({
      where: {
        orderNumber: context.params.orderNumber
      },
      include: {
        items: true
      }
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    if (order.confirmationToken !== token) {
      return NextResponse.json({ error: "Invalid confirmation token" }, { status: 403 });
    }

    return NextResponse.json({ order: toPublicOrderDTO(order) });
  } catch {
    return NextResponse.json(
      { error: "Order lookup is unavailable until the database is configured" },
      { status: 503 }
    );
  }
}
