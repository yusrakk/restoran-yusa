import { prisma } from "../../../../../lib/prisma";
import { NextRequest, NextResponse } from "next/server";

// GET /api/recipe/[id]
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: idParam } = await params;
    const id = parseInt(idParam);
    const recipe = await prisma.recipe.findUnique({
      where: { id },
      include: {
        menu: true,
        recipeIngredients: {
          include: {
            ingredient: true
          }
        }
      }
    });

    if (!recipe) {
      return NextResponse.json({ error: "Recipe not found" }, { status: 404 });
    }

    return NextResponse.json(recipe);
  } catch (error) {
    console.error("Error fetching recipe:", error);
    return NextResponse.json({ error: "Failed to fetch recipe" }, { status: 500 });
  }
}

// PUT /api/recipe/[id]
export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: idParam } = await params;
    const id = parseInt(idParam);
    const body = await req.json();
    const { menuId, ingredients } = body;

    // Delete existing recipe ingredients
    await prisma.recipeIngredient.deleteMany({
      where: { recipeId: id }
    });

    // Update recipe with new ingredients
    const updatedRecipe = await prisma.recipe.update({
      where: { id },
      data: {
        menuId: menuId ? parseInt(menuId) : undefined,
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

    return NextResponse.json(updatedRecipe);
  } catch (error) {
    console.error("Error updating recipe:", error);
    return NextResponse.json({ error: "Failed to update recipe" }, { status: 500 });
  }
}

// DELETE /api/recipe/[id]
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: idParam } = await params;
    const id = parseInt(idParam);

    // Delete recipe ingredients first
    await prisma.recipeIngredient.deleteMany({
      where: { recipeId: id }
    });

    // Delete recipe
    await prisma.recipe.delete({
      where: { id }
    });

    return NextResponse.json({ message: "Recipe deleted successfully" });
  } catch (error) {
    console.error("Error deleting recipe:", error);
    return NextResponse.json({ error: "Failed to delete recipe" }, { status: 500 });
  }
}
