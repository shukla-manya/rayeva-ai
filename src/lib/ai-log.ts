import { prisma } from "./db";

export type AiLogInput = {
  module: "category-tag" | "proposal" | "impact" | "whatsapp";
  conversationId?: string | null;
  prompt: string;
  response?: string | null;
  model?: string | null;
  tokensUsed?: number | null;
  error?: string | null;
};

export async function logAiCall(input: AiLogInput): Promise<void> {
  try {
    await prisma.aiLog.create({
      data: {
        module: input.module,
        conversationId: input.conversationId ?? null,
        prompt: input.prompt,
        response: input.response ?? null,
        model: input.model ?? null,
        tokensUsed: input.tokensUsed ?? null,
        error: input.error ?? null,
      },
    });
  } catch (e) {
    console.error("[AiLog] Failed to persist log:", e);
  }
}
