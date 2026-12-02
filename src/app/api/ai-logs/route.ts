import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = Math.min(Number(searchParams.get("limit")) || 50, 100);
    const module = searchParams.get("module");
    const logs = await prisma.aiLog.findMany({
      where: module ? { module } : undefined,
      orderBy: { createdAt: "desc" },
      take: limit,
    });
    return NextResponse.json({
      logs: logs.map((l) => ({
        id: l.id,
        module: l.module,
        prompt: l.prompt,
        response: l.response,
        model: l.model,
        tokensUsed: l.tokensUsed,
        error: l.error,
        createdAt: l.createdAt.toISOString(),
      })),
    });
  } catch (err) {
    console.error("[ai-logs]", err);
    return NextResponse.json({ error: "Failed to fetch logs" }, { status: 500 });
  }
}
