import OpenAI from "openai";
import { env } from "./env";
import { logAiCall } from "./ai-log";

let _client: OpenAI | null = null;

function getClient(): OpenAI {
  const key = env.groqApiKey();
  if (!key) {
    throw new Error("GROQ_API_KEY is not set. Add it to .env");
  }
  if (!_client) {
    _client = new OpenAI({
      apiKey: key,
      baseURL: "https://api.groq.com/openai/v1",
    });
  }
  return _client;
}

export type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

export async function chat(
  messages: ChatMessage[],
  options: {
    module: "category-tag" | "proposal" | "impact" | "whatsapp";
    responseFormat?: "json_object";
    conversationId?: string | null;
  }
): Promise<{ content: string; model: string; usage?: { total_tokens: number } }> {
  const client = getClient();
  const model = env.groqModel();
  const lastUser = messages.filter((m) => m.role === "user").pop();
  const promptForLog = lastUser?.content ?? JSON.stringify(messages);

  try {
    const completion = await client.chat.completions.create({
      model,
      messages,
      response_format: options.responseFormat ? { type: "json_object" } : undefined,
      temperature: 0.4,
    });

    const content = completion.choices[0]?.message?.content ?? "";
    const usage = completion.usage;

    await logAiCall({
      module: options.module,
      conversationId: options.conversationId ?? null,
      prompt: promptForLog,
      response: content,
      model: completion.model,
      tokensUsed: usage?.total_tokens ?? null,
    });

    return {
      content,
      model: completion.model,
      usage: usage ? { total_tokens: usage.total_tokens } : undefined,
    };
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : String(err);
    await logAiCall({
      module: options.module,
      prompt: promptForLog,
      error: errorMessage,
    });
    throw err;
  }
}
