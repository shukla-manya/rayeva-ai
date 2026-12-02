import { NextResponse } from "next/server";
import { generateProposal } from "@/services/proposal-service";
import { proposalInputSchema } from "@/lib/validators";
import { prisma } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = proposalInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const { budgetLimit, preferences, useCase } = parsed.data;
    const result = await generateProposal(budgetLimit, preferences, useCase);
    const proposal = await prisma.proposal.create({
      data: {
        title: result.impactSummary.headline,
        budgetLimit,
        productMix: JSON.stringify(result.suggestedMix),
        costBreakdown: JSON.stringify(result.budgetAllocation),
        impactSummary: JSON.stringify(result.impactSummary),
        rawAiResponse: JSON.stringify(result),
      },
    });
    return NextResponse.json({
      proposal: {
        id: proposal.id,
        budgetLimit: proposal.budgetLimit,
        impactHeadline: result.impactSummary.headline,
        createdAt: proposal.createdAt.toISOString(),
      },
      generated: result,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Proposal generation failed";
    console.error("[proposals/generate]", err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
