import { prisma } from "../../../../lib/prisma";
import { NextRequest, NextResponse } from "next/server";

// GET /api/recipe
export async function GET() {
  try {
    const recipes = await prisma.recipe.findMany({ 
      include: { 
        menu: true,
        recipeIngredients: {
          include: {
            ingredient: true
          }
        }
      } 
    });
    return NextResponse.json(recipes);
  } catch (error) {
    console.error("Error fetching recipes:", error);
    return NextResponse.json({ error: "Failed to fetch recipes" }, { status: 500 });
  }
}

// POST /api/recipe
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { menuId, ingredients } = body;
    
    if (!menuId) {
      return NextResponse.json({ error: "Menu ID required" }, { status: 400 });
    }

    // Check if recipe already exists for this menu
    const existingRecipe = await prisma.recipe.findUnique({
      where: { menuId: parseInt(menuId) }
    });

    if (existingRecipe) {
      return NextResponse.json({ error: "Recipe already exists for this menu" }, { status: 400 });
    }

    // Create recipe with ingredients
    const newRecipe = await prisma.recipe.create({
      data: {
        menuId: parseInt(menuId),
        recipeIngredients: {
          create: ingredients?.map((ing: any) => ({
            ingredientId: parseInt(ing.ingredientId),
            quantity: parseFloat(ing.quantity)
          })) || []
        }
      },
      include: {
        menu: true,
        recipeIngredients: {
          include: {
            ingredient: true
          }
        }
      }
    });

    return NextResponse.json(newRecipe);
  } catch (error) {
    console.error("Error creating recipe:", error);
    return NextResponse.json({ error: "Failed to create recipe" }, { status: 500 });
  }
}
