import { NextResponse } from "next/server";
import { generateCategoryAndTags } from "@/services/category-tag-service";
import { categoryTagInputSchema } from "@/lib/validators";
import { prisma } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = categoryTagInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const { name, description } = parsed.data;
    const result = await generateCategoryAndTags(name, description);
    const product = await prisma.product.create({
      data: {
        name,
        description: description ?? null,
        primaryCategory: result.primaryCategory,
        subCategory: result.subCategory,
        seoTags: JSON.stringify(result.seoTags),
        sustainabilityFilters: JSON.stringify(result.sustainabilityFilters),
        rawAiResponse: JSON.stringify(result),
      },
    });
    return NextResponse.json({
      product: {
        id: product.id,
        name: product.name,
        primaryCategory: product.primaryCategory,
        subCategory: product.subCategory,
        seoTags: result.seoTags,
        sustainabilityFilters: result.sustainabilityFilters,
      },
      generated: result,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Catalog generation failed";
    console.error("[catalog/generate]", err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
