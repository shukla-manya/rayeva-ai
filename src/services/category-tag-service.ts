import { chat } from "@/lib/openai";
import {
  PRIMARY_CATEGORIES,
  categoryTagOutputSchema,
  type CategoryTagOutput,
} from "@/lib/validators";

const CATEGORY_LIST = PRIMARY_CATEGORIES.join(", ");

const SYSTEM_PROMPT = `You are a catalog assistant for a sustainable B2B commerce platform. Given a product name and optional description, you must return a JSON object with exactly these keys (no extra keys):
- primaryCategory: one of [${CATEGORY_LIST}]
- subCategory: a specific sub-category string (e.g. "Reusable Cutlery", "Bamboo Toothbrushes")
- seoTags: array of 5–10 SEO-friendly tags (lowercase, short phrases)
- sustainabilityFilters: array of applicable filters from this set (use only these): plastic-free, compostable, biodegradable, vegan, recycled, recyclable, reusable, organic, fair-trade, carbon-neutral, locally-sourced, FSC-certified, B Corp. Return only the filters that truly apply.`;

function buildUserPrompt(name: string, description?: string): string {
  return `Product name: ${name}${description ? `\nDescription: ${description}` : ""}\n\nReturn only valid JSON.`;
}

export async function generateCategoryAndTags(
  name: string,
  description?: string
): Promise<CategoryTagOutput> {
  const userPrompt = buildUserPrompt(name, description ?? "");
  const { content } = await chat(
    [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: userPrompt },
    ],
    { module: "category-tag", responseFormat: "json_object" }
  );

  let parsed: unknown;
  try {
    parsed = JSON.parse(content);
  } catch {
    throw new Error("AI returned invalid JSON for category/tags");
  }

  const result = categoryTagOutputSchema.safeParse(parsed);
  if (!result.success) {
    throw new Error(`AI output validation failed: ${result.error.message}`);
  }
  return result.data;
}
