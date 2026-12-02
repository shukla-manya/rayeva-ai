import { prisma } from "@/lib/db";
import { chat } from "@/lib/openai";
import { logAiCall } from "@/lib/ai-log";

const RETURN_POLICY = `Return policy: Unopened items can be returned within 30 days for a full refund. Sustainable/compostable items are non-returnable once opened. Contact support@rayeva.com with your order number.`;

const ESCALATION_KEYWORDS = [
  "refund",
  "complaint",
  "manager",
  "speak to human",
  "escalate",
  "not satisfied",
  "cancel order",
  "dispute",
];

function detectEscalation(message: string): boolean {
  const lower = message.toLowerCase();
  return ESCALATION_KEYWORDS.some((k) => lower.includes(k));
}

function normalizeOrderNumber(input: string): string {
  return input.replace(/\s/g, "").toUpperCase();
}

export async function findOrderByNumber(orderNumber: string) {
  const normalized = normalizeOrderNumber(orderNumber);
  return prisma.order.findFirst({
    where: { orderNumber: normalized },
    include: { impact: true },
  });
}

export async function getOrderStatus(orderNumber: string): Promise<string> {
  const order = await findOrderByNumber(orderNumber);
  if (!order)
    return `We couldn't find an order with number "${orderNumber}". Please check and try again.`;
  const status = order.status;
  const items = JSON.parse(order.items) as { productName: string; quantity: number }[];
  const summary = items.map((i) => `${i.productName} (×${i.quantity})`).join(", ");
  return `Order ${order.orderNumber} is ${status}. Items: ${summary}. Last updated: ${new Date(order.updatedAt).toLocaleDateString()}.`;
}

async function logSupportTurn(conversationId: string, prompt: string, response: string) {
  await logAiCall({
    module: "whatsapp",
    conversationId,
    prompt,
    response,
  });
}

export async function handleSupportMessage(
  message: string,
  conversationId: string
): Promise<{ reply: string; escalated: boolean }> {
  if (detectEscalation(message)) {
    const reply =
      "We've escalated your request. A team member will contact you shortly. Reference: " +
      conversationId.slice(0, 8) +
      ".";
    await logSupportTurn(conversationId, message, reply);
    const orderNumberMatch = message.match(/(?:order\s*#?\s*)?([A-Z0-9-]{4,})/i);
    if (orderNumberMatch) await markOrderEscalated(orderNumberMatch[1], "refund/complaint");
    return { reply, escalated: true };
  }

  const orderStatusIntent =
    /\border\b.*\b(status|where|track|tracking)\b|\b(where is my order|order status)\b|\b(order\s*#?\s*[A-Z0-9-]+)/i.test(
      message
    );
  const returnIntent = /\breturn|refund policy|send back\b/i.test(message) && !detectEscalation(message);

  if (returnIntent) {
    await logSupportTurn(conversationId, message, RETURN_POLICY);
    return { reply: RETURN_POLICY, escalated: false };
  }

  const orderNumberMatch = message.match(/(?:order\s*#?\s*)?([A-Z0-9-]{4,})/i);
  const orderNumber = orderNumberMatch ? orderNumberMatch[1] : null;

  if (orderStatusIntent && orderNumber) {
    const statusText = await getOrderStatus(orderNumber);
    await logSupportTurn(conversationId, message, statusText);
    return { reply: statusText, escalated: false };
  }

  if (orderStatusIntent && !orderNumber) {
    const reply = "Please share your order number (e.g. ORD-1001) so we can look up the status.";
    await logSupportTurn(conversationId, message, reply);
    return { reply, escalated: false };
  }

  const { content } = await chat(
    [
      {
        role: "system",
        content: `You are a friendly support bot for Rayeva, a B2B sustainable commerce company. You can:
- Answer order status: ask for order number if missing, then look up is done by the system.
- Explain return policy: 30 days for unopened items; compostable/opened items non-returnable.
- For refunds, complaints, or "speak to manager": say the request is escalated and they'll be contacted.
Keep replies short (1-3 sentences). If you don't know, say "I can help with order status and returns. What do you need?"`,
      },
      { role: "user", content: message },
    ],
    { module: "whatsapp", conversationId }
  );
  return { reply: content.trim(), escalated: false };
}

export async function markOrderEscalated(orderNumber: string, reason: string) {
  const order = await findOrderByNumber(orderNumber);
  if (order && !order.escalatedAt) {
    await prisma.order.update({
      where: { id: order.id },
      data: { escalatedAt: new Date(), escalationReason: reason },
    });
  }
}
