import { NextResponse } from "next/server";
import { ensureCatalogSeed, getCatalogProductBySlug } from "@/lib/server/catalog";

type RouteContext = {
  params: {
    slug: string;
  };
};

export async function GET(_: Request, context: RouteContext) {
  await ensureCatalogSeed();
  const product = await getCatalogProductBySlug(context.params.slug);

  if (!product) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ product });
}
