import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json({
    cartId: crypto.randomUUID(),
    createdAt: new Date().toISOString()
  });
}
