import { prisma } from '../../../../lib/prisma';
import { NextRequest, NextResponse } from 'next/server';

// GET /api/recipeIngredient
export async function GET() {
  const recipeIngredients = await prisma.recipeIngredient.findMany();
  return NextResponse.json(recipeIngredients);
}

// POST /api/recipeIngredient
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { recipeId, ingredientId, quantity } = body;
  if (!recipeId || !ingredientId || !quantity) {
    return NextResponse.json(
      { error: 'recipeId, ingredientId, and quantity required' },
      { status: 400 }
    );
  }
  const newRecipeIngredient = await prisma.recipeIngredient.create({
    data: {
      recipeId: Number(recipeId),
      ingredientId: Number(ingredientId),
      quantity: parseFloat(quantity),
    },
  });
  return NextResponse.json(newRecipeIngredient);
}
