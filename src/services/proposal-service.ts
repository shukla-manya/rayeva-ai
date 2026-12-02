import { chat } from "@/lib/openai";
import { proposalOutputSchema, type ProposalOutput } from "@/lib/validators";

const SYSTEM_PROMPT = `You are a B2B sales assistant for a sustainable products company. Given a budget limit (in currency units) and optional preferences/use case, suggest a sustainable product mix and impact summary.

Return a single JSON object with:
- suggestedMix: array of objects, each with: productName, quantity (integer), unitPrice, totalPrice, sustainabilityNotes (short string)
- budgetAllocation: object mapping category names to amounts (e.g. {"Packaging": 400, "Personal Care": 200})
- totalEstimatedCost: number (must not exceed the given budget limit)
- impactSummary: { headline: string, bullets: array of 3–6 impact statements (e.g. "Plastic saved", "Carbon avoided", "Local sourcing") }

Use realistic product names and prices for eco-friendly B2B products (e.g. compostable cups, bamboo cutlery, recycled paper). Total must be <= budget. Return only valid JSON.`;

function buildUserPrompt(budgetLimit: number, preferences?: string, useCase?: string): string {
  let text = `Budget limit: ${budgetLimit}`;
  if (preferences) text += `\nPreferences: ${preferences}`;
  if (useCase) text += `\nUse case: ${useCase}`;
  text += "\n\nReturn only valid JSON.";
  return text;
}

export async function generateProposal(
  budgetLimit: number,
  preferences?: string,
  useCase?: string
): Promise<ProposalOutput> {
  const userPrompt = buildUserPrompt(budgetLimit, preferences ?? "", useCase ?? "");
  const { content } = await chat(
    [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: userPrompt },
    ],
    { module: "proposal", responseFormat: "json_object" }
  );

  let parsed: unknown;
  try {
    parsed = JSON.parse(content);
  } catch {
    throw new Error("AI returned invalid JSON for proposal");
  }

  const result = proposalOutputSchema.safeParse(parsed);
  if (!result.success) {
    throw new Error(`Proposal validation failed: ${result.error.message}`);
  }
  const data = result.data;
  if (data.totalEstimatedCost > budgetLimit) {
    throw new Error(
      `Proposal total (${data.totalEstimatedCost}) exceeds budget (${budgetLimit})`
    );
  }
  return data;
}
