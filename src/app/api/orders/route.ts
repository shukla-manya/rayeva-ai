import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { z } from "zod";

const orderItemSchema = z.object({
  productId: z.string(),
  productName: z.string(),
  quantity: z.number().int().min(1),
});

const createOrderSchema = z.object({
  orderNumber: z.string().min(1).max(50),
  status: z.enum(["pending", "confirmed", "shipped", "delivered", "cancelled"]).default("pending"),
  items: z.array(orderItemSchema).min(1),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Validation failed", details: parsed.error.flatten() }, { status: 400 });
    }
    const { orderNumber, status, items } = parsed.data;
    const order = await prisma.order.create({
      data: {
        orderNumber: orderNumber.toUpperCase().replace(/\s/g, ""),
        status,
        items: JSON.stringify(items),
      },
    });
    return NextResponse.json({
      order: {
        id: order.id,
        orderNumber: order.orderNumber,
        status: order.status,
        items: JSON.parse(order.items),
        createdAt: order.createdAt.toISOString(),
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to create order";
    console.error("[orders POST]", err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const orderNumber = searchParams.get("orderNumber");
    if (orderNumber) {
      const normalized = orderNumber.replace(/\s/g, "").toUpperCase();
      const order = await prisma.order.findUnique({
        where: { orderNumber: normalized },
        include: { impact: true },
      });
      if (!order)
        return NextResponse.json({ error: "Order not found" }, { status: 404 });
      return NextResponse.json({
        order: {
          id: order.id,
          orderNumber: order.orderNumber,
          status: order.status,
          items: JSON.parse(order.items),
          impact: order.impact
            ? {
                plasticSavedGrams: order.impact.plasticSavedGrams,
                carbonAvoidedKg: order.impact.carbonAvoidedKg,
                localSourcingSummary: order.impact.localSourcingSummary,
                statement: order.impact.statement,
              }
            : null,
          createdAt: order.createdAt.toISOString(),
        },
      });
    }
    const orders = await prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      include: { impact: true },
    });
    return NextResponse.json({
      orders: orders.map((o) => ({
        id: o.id,
        orderNumber: o.orderNumber,
        status: o.status,
        items: JSON.parse(o.items),
        hasImpact: !!o.impact,
        createdAt: o.createdAt.toISOString(),
      })),
    });
  } catch (err) {
    console.error("[orders GET]", err);
    return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 });
  }
}
