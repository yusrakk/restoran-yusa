import { prisma } from "../../../lib/prisma";
import { NextRequest, NextResponse } from "next/server";

// GET /api/order
export async function GET() {
  const orders = await prisma.order.findMany({ include: { orderItems: true, payment: true } });
  return NextResponse.json(orders);
}

// POST /api/order
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { waiterId, tableNumber } = body;
  if (!waiterId || !tableNumber) {
    return NextResponse.json({ error: "waiterId and tableNumber required" }, { status: 400 });
  }
  const newOrder = await prisma.order.create({
    data: { waiterId: Number(waiterId), tableNumber: Number(tableNumber) },
  });
  return NextResponse.json(newOrder);
}
