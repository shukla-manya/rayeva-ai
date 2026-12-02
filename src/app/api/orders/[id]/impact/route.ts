import { NextResponse } from "next/server";
import { generateAndSaveImpact } from "@/services/impact-service";

export const dynamic = "force-dynamic";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const result = await generateAndSaveImpact(id);
    return NextResponse.json({
      impact: {
        plasticSavedGrams: result.metrics.plasticSavedGrams,
        carbonAvoidedKg: result.metrics.carbonAvoidedKg,
        localSourcingSummary: result.metrics.localSourcingSummary,
        statement: result.statement,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Impact generation failed";
    console.error("[orders impact]", err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { prisma } = await import("@/lib/db");
    const impact = await prisma.orderImpact.findUnique({
      where: { orderId: id },
    });
    if (!impact)
      return NextResponse.json({ error: "Impact not found" }, { status: 404 });
    return NextResponse.json({
      impact: {
        plasticSavedGrams: impact.plasticSavedGrams,
        carbonAvoidedKg: impact.carbonAvoidedKg,
        localSourcingSummary: impact.localSourcingSummary,
        statement: impact.statement,
      },
    });
  } catch (err) {
    console.error("[orders impact GET]", err);
    return NextResponse.json({ error: "Failed to fetch impact" }, { status: 500 });
  }
}
