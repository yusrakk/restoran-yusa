import { prisma } from "../../../lib/prisma";
import { NextRequest, NextResponse } from "next/server";

// GET /api/recipe
export async function GET() {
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
}

// POST /api/recipe
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { menuId } = body;
  if (!menuId) {
    return NextResponse.json({ error: "Menu ID required" }, { status: 400 });
  }

  // Check if menu exists
  const menu = await prisma.menu.findUnique({ where: { id: parseInt(menuId) } });
  if (!menu) {
    return NextResponse.json({ error: "Menu not found" }, { status: 404 });
  }

  // Check if recipe already exists for this menu
  const existingRecipe = await prisma.recipe.findUnique({ where: { menuId: parseInt(menuId) } });
  if (existingRecipe) {
    return NextResponse.json({ error: "Recipe already exists for this menu" }, { status: 400 });
  }

  const newRecipe = await prisma.recipe.create({
    data: { menuId: parseInt(menuId) },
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
}
