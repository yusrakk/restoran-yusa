import { prisma } from '../../../../lib/prisma';
import { NextRequest, NextResponse } from 'next/server';

// GET /api/menu
export async function GET() {
  const menus = await prisma.menu.findMany();
  return NextResponse.json(menus);
}

// POST /api/menu
export async function POST(req: NextRequest) {
  const body = await req.json();

  const { name, description, price } = body;
  if (!name || !price) {
    return NextResponse.json({ error: 'Name and price required' }, { status: 400 });
  }

  const newMenu = await prisma.menu.create({
    data: {
      name,
      description,
      price: parseFloat(price),
    },
  });

  return NextResponse.json(newMenu);
}
