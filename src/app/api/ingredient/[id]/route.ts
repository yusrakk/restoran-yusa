import { prisma } from '../../../../../lib/prisma';
import { NextRequest, NextResponse } from 'next/server';

// GET /api/ingredient/[id]
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: idParam } = await params;
    const id = parseInt(idParam);
    const ingredient = await prisma.ingredient.findUnique({
      where: { id }
    });
    
    if (!ingredient) {
      return NextResponse.json({ error: 'Ingredient not found' }, { status: 404 });
    }
    
    return NextResponse.json(ingredient);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch ingredient' }, { status: 500 });
  }
}

// PUT /api/ingredient/[id]
export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: idParam } = await params;
    const id = parseInt(idParam);
    const body = await req.json();
    const { name, stock, unit, category, minimumStock, price } = body;
    
    if (!name || stock === undefined || !unit) {
      return NextResponse.json({ error: 'Name, stock, and unit required' }, { status: 400 });
    }

    // Cek apakah nama bahan sudah ada (kecuali untuk ingredient yang sedang diedit)
    const existingIngredient = await prisma.ingredient.findFirst({
      where: { 
        name: { 
          equals: name.trim(),
          mode: 'insensitive' // Case insensitive
        },
        NOT: {
          id: id // Exclude current ingredient
        }
      }
    });

    if (existingIngredient) {
      return NextResponse.json({ 
        error: `Bahan dengan nama "${name}" sudah ada. Silakan gunakan nama lain.` 
      }, { status: 400 });
    }
    
    const updatedIngredient = await prisma.ingredient.update({
      where: { id },
      data: { 
        name: name.trim(), 
        stock: parseFloat(stock), 
        unit,
        category: category || null,
        minimumStock: minimumStock ? parseFloat(minimumStock) : 0,
        price: price ? parseFloat(price) : 0
      },
    });
    
    return NextResponse.json(updatedIngredient);
  } catch (error) {
    console.error("Error updating ingredient:", error);
    return NextResponse.json({ 
      error: "Failed to update ingredient", 
      details: error instanceof Error ? error.message : "Unknown error" 
    }, { status: 500 });
  }
}

// DELETE /api/ingredient/[id]
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: idParam } = await params;
    const id = parseInt(idParam);
    
    await prisma.ingredient.delete({
      where: { id }
    });
    
    return NextResponse.json({ message: 'Ingredient deleted successfully' });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete ingredient' }, { status: 500 });
  }
}
