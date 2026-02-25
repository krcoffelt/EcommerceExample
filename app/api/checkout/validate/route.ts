import { NextResponse } from "next/server";
import { validateCheckoutPayload } from "@/lib/server/order";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ valid: false, error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = validateCheckoutPayload(body);

  if (!parsed.success) {
    return NextResponse.json(
      { valid: false, errors: parsed.error.flatten() },
      { status: 400 }
    );
  }

  return NextResponse.json({ valid: true });
}
