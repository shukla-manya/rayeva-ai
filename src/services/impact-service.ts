import { prisma } from "@/lib/db";
import { chat } from "@/lib/openai";

const DEFAULT_PLASTIC_SAVED_PER_UNIT_GRAMS = 50;
const DEFAULT_CARBON_AVOIDED_PER_UNIT_KG = 0.02;

type OrderItem = { productId: string; productName: string; quantity: number };

export type ImpactMetrics = {
  plasticSavedGrams: number;
  carbonAvoidedKg: number;
  localSourcingSummary: string;
};

export async function computeImpactMetrics(orderId: string): Promise<ImpactMetrics> {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
  });
  if (!order) throw new Error("Order not found");
  const items: OrderItem[] = JSON.parse(order.items);
  let plasticSavedGrams = 0;
  let carbonAvoidedKg = 0;
  let localSourcedCount = 0;
  let totalUnits = 0;

  for (const item of items) {
    const product = await prisma.product.findUnique({
      where: { id: item.productId },
    });
    const plasticPerUnit = product?.plasticSavedPerUnitGrams ?? DEFAULT_PLASTIC_SAVED_PER_UNIT_GRAMS;
    const carbonPerUnit = product?.carbonAvoidedPerUnitKg ?? DEFAULT_CARBON_AVOIDED_PER_UNIT_KG;
    plasticSavedGrams += plasticPerUnit * item.quantity;
    carbonAvoidedKg += carbonPerUnit * item.quantity;
    totalUnits += item.quantity;
    if (product?.isLocallySourced) localSourcedCount += item.quantity;
  }

  const localPct = totalUnits > 0 ? Math.round((localSourcedCount / totalUnits) * 100) : 0;
  const localSourcingSummary =
    localSourcedCount > 0
      ? `${localSourcedCount} of ${totalUnits} units from local suppliers (${localPct}% locally sourced).`
      : "No locally sourced items in this order.";

  return {
    plasticSavedGrams,
    carbonAvoidedKg,
    localSourcingSummary,
  };
}

export async function generateImpactStatement(metrics: ImpactMetrics): Promise<string> {
  const userPrompt = `Write a short, human-readable impact statement (2–4 sentences) for a B2B sustainable commerce order. Use ONLY these exact numbers — do not invent any others:
- Plastic saved: ${metrics.plasticSavedGrams} grams
- Carbon avoided: ${metrics.carbonAvoidedKg} kg CO₂e
- Local sourcing: ${metrics.localSourcingSummary}

Write in a professional, positive tone. No bullet list — flowing paragraph(s) only.`;

  const { content } = await chat(
    [
      {
        role: "system",
        content:
          "You write brief impact statements for sustainable commerce. Use only the numbers and facts provided. Output plain text only, no JSON.",
      },
      { role: "user", content: userPrompt },
    ],
    { module: "impact" }
  );
  return content.trim();
}

export async function generateAndSaveImpact(orderId: string) {
  const metrics = await computeImpactMetrics(orderId);
  const statement = await generateImpactStatement(metrics);
  const raw = JSON.stringify({ metrics, statement });
  await prisma.orderImpact.upsert({
    where: { orderId },
    create: {
      orderId,
      plasticSavedGrams: metrics.plasticSavedGrams,
      carbonAvoidedKg: metrics.carbonAvoidedKg,
      localSourcingSummary: metrics.localSourcingSummary,
      statement,
      rawAiResponse: raw,
    },
    update: {
      plasticSavedGrams: metrics.plasticSavedGrams,
      carbonAvoidedKg: metrics.carbonAvoidedKg,
      localSourcingSummary: metrics.localSourcingSummary,
      statement,
      rawAiResponse: raw,
    },
  });
  return { metrics, statement };
}
