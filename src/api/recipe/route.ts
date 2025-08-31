import { prisma } from "../../../lib/prisma";
import { NextRequest, NextResponse } from "next/server";

// GET /api/recipe
export async function GET() {
  const recipes = await prisma.recipe.findMany({ include: { ingredients: true } });
  return NextResponse.json(recipes);
}

// POST /api/recipe
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { name, description } = body;
  if (!name) {
    return NextResponse.json({ error: "Name required" }, { status: 400 });
  }
  const newRecipe = await prisma.recipe.create({
    data: { name, description },
  });
  return NextResponse.json(newRecipe);
}
