import { prisma } from '../../../../lib/prisma';
import { NextRequest, NextResponse } from 'next/server';

// GET /api/ingredient
export async function GET() {
  const ingredients = await prisma.ingredient.findMany();
  return NextResponse.json(ingredients);
}

// POST /api/ingredient
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, stock, unit, category, minimumStock, price } = body;
    
    if (!name || !stock || !unit) {
      return NextResponse.json({ error: 'Name, stock, and unit required' }, { status: 400 });
    }

    // Cek apakah nama bahan sudah ada
    const existingIngredient = await prisma.ingredient.findFirst({
      where: { 
        name: { 
          equals: name.trim(),
          mode: 'insensitive' // Case insensitive
        }
      }
    });

    if (existingIngredient) {
      return NextResponse.json({ 
        error: `Bahan dengan nama "${name}" sudah ada. Silakan gunakan nama lain.` 
      }, { status: 400 });
    }

    const newIngredient = await prisma.ingredient.create({
      data: { 
        name: name.trim(), 
        stock: parseFloat(stock), 
        unit,
        category: category || null,
        minimumStock: minimumStock ? parseFloat(minimumStock) : 0,
        price: price ? parseFloat(price) : 0
      },
    });
    
    return NextResponse.json(newIngredient);
  } catch (error) {
    console.error("Error creating ingredient:", error);
    return NextResponse.json({ 
      error: "Failed to create ingredient", 
      details: error instanceof Error ? error.message : "Unknown error" 
    }, { status: 500 });
  }
}
