import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const proposals = await prisma.proposal.findMany({
      orderBy: { createdAt: "desc" },
    });
    const mapped = proposals.map((p) => ({
      id: p.id,
      title: p.title,
      budgetLimit: p.budgetLimit,
      productMix: JSON.parse(p.productMix) as unknown,
      costBreakdown: JSON.parse(p.costBreakdown) as Record<string, number>,
      impactSummary: JSON.parse(p.impactSummary) as { headline: string; bullets: string[] },
      createdAt: p.createdAt.toISOString(),
    }));
    return NextResponse.json({ proposals: mapped });
  } catch (err) {
    console.error("[proposals/list]", err);
    return NextResponse.json({ error: "Failed to list proposals" }, { status: 500 });
  }
}
