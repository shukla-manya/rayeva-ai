import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const products = await prisma.product.findMany({
      orderBy: { createdAt: "desc" },
    });
    const mapped = products.map((p) => ({
      id: p.id,
      name: p.name,
      description: p.description,
      primaryCategory: p.primaryCategory,
      subCategory: p.subCategory,
      seoTags: JSON.parse(p.seoTags) as string[],
      sustainabilityFilters: JSON.parse(p.sustainabilityFilters) as string[],
      createdAt: p.createdAt.toISOString(),
    }));
    return NextResponse.json({ products: mapped });
  } catch (err) {
    console.error("[catalog/products]", err);
    return NextResponse.json({ error: "Failed to list products" }, { status: 500 });
  }
}
