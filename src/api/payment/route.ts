import { prisma } from "../../../lib/prisma";
import { NextRequest, NextResponse } from "next/server";

// GET /api/payment
export async function GET() {
  const payments = await prisma.payment.findMany();
  return NextResponse.json(payments);
}

// POST /api/payment
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { orderId, cashierId, totalPrice } = body;
  if (!orderId || !cashierId || !totalPrice) {
    return NextResponse.json({ error: "orderId, cashierId, and totalPrice required" }, { status: 400 });
  }
  const newPayment = await prisma.payment.create({
    data: { orderId: Number(orderId), cashierId: Number(cashierId), totalPrice: parseFloat(totalPrice) },
  });
  return NextResponse.json(newPayment);
}
