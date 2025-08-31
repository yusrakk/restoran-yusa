import { prisma } from '../../../../../lib/prisma';
import { NextRequest, NextResponse } from 'next/server';

// GET /api/menu/[id]
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const menu = await prisma.menu.findUnique({
      where: { id: parseInt(params.id) }
    });
    
    if (!menu) {
      return NextResponse.json({ error: 'Menu not found' }, { status: 404 });
    }
    
    return NextResponse.json(menu);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch menu' }, { status: 500 });
  }
}

// PUT /api/menu/[id]
export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await req.json();
    const { name, description, price } = body;
    
    if (!name || !price) {
      return NextResponse.json({ error: 'Name and price required' }, { status: 400 });
    }
    
    const updated = await prisma.menu.update({
      where: { id: parseInt(params.id) },
      data: {
        name,
        description,
        price: parseFloat(price),
      },
    });
    
    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update menu' }, { status: 500 });
  }
}

// DELETE /api/menu/[id]
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await prisma.menu.delete({
      where: { id: parseInt(params.id) }
    });
    
    return NextResponse.json({ message: 'Menu deleted successfully' });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete menu' }, { status: 500 });
  }
} 
