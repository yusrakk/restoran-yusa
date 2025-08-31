import { prisma } from "../../../lib/prisma";
import { NextRequest, NextResponse } from "next/server";

// GET /api/orderItem
export async function GET() {
  const orderItems = await prisma.orderItem.findMany();
  return NextResponse.json(orderItems);
}

// POST /api/orderItem
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { orderId, menuId, quantity } = body;
  if (!orderId || !menuId || !quantity) {
    return NextResponse.json({ error: "orderId, menuId, and quantity required" }, { status: 400 });
  }
  const newOrderItem = await prisma.orderItem.create({
    data: { orderId: Number(orderId), menuId: Number(menuId), quantity: Number(quantity) },
  });
  return NextResponse.json(newOrderItem);
}
