import { NextResponse } from "next/server";
import { handleSupportMessage } from "@/services/support-service";
import { z } from "zod";
import { randomBytes } from "crypto";

const chatSchema = z.object({
  message: z.string().min(1).max(2000),
  conversationId: z.string().max(100).nullish(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = chatSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Validation failed", details: parsed.error.flatten() }, { status: 400 });
    }
    const { message, conversationId: providedId } = parsed.data;
    const conversationId = providedId ?? `conv_${randomBytes(8).toString("hex")}`;
    const { reply, escalated } = await handleSupportMessage(message, conversationId);
    return NextResponse.json({ reply, escalated, conversationId });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Support chat failed";
    console.error("[support/chat]", err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
