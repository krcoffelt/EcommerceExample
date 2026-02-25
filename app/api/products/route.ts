import { NextResponse } from "next/server";
import { ensureCatalogSeed, getCatalogProducts } from "@/lib/server/catalog";

export async function GET() {
  await ensureCatalogSeed();
  const products = await getCatalogProducts();
  return NextResponse.json({ products });
}
