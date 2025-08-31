const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function seedRecipes() {
  try {
    console.log('🌱 Seeding recipes...')

    // Get existing menus and ingredients
    const menus = await prisma.menu.findMany()
    const ingredients = await prisma.ingredient.findMany()

    if (menus.length === 0) {
      console.log('❌ No menus found. Please seed menus first.')
      return
    }

    if (ingredients.length === 0) {
      console.log('❌ No ingredients found. Please seed ingredients first.')
      return
    }

    // Delete existing recipes to avoid conflicts
    await prisma.recipeIngredient.deleteMany()
    await prisma.recipe.deleteMany()

    // Sample recipes
    const recipes = [
      {
        menuId: menus[0]?.id,
        ingredients: [
          { ingredientId: ingredients[0]?.id, quantity: 0.5 },
          { ingredientId: ingredients[1]?.id, quantity: 0.2 },
          { ingredientId: ingredients[2]?.id, quantity: 0.1 }
        ]
      },
      {
        menuId: menus[1]?.id,
        ingredients: [
          { ingredientId: ingredients[1]?.id, quantity: 0.3 },
          { ingredientId: ingredients[3]?.id, quantity: 0.2 },
          { ingredientId: ingredients[4]?.id, quantity: 0.15 }
        ]
      },
      {
        menuId: menus[2]?.id,
        ingredients: [
          { ingredientId: ingredients[0]?.id, quantity: 0.4 },
          { ingredientId: ingredients[2]?.id, quantity: 0.3 },
          { ingredientId: ingredients[5]?.id, quantity: 0.1 }
        ]
      }
    ]

    for (const recipeData of recipes) {
      if (recipeData.menuId) {
        const recipe = await prisma.recipe.create({
          data: {
            menuId: recipeData.menuId,
            recipeIngredients: {
              create: recipeData.ingredients
                .filter(ing => ing.ingredientId)
                .map(ing => ({
                  ingredientId: ing.ingredientId,
                  quantity: ing.quantity
                }))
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
        })

        console.log(`✅ Created recipe for menu: ${recipe.menu.name}`)
      }
    }

    console.log('🎉 Recipe seeding completed!')

  } catch (error) {
    console.error('❌ Error seeding recipes:', error)
  } finally {
    await prisma.$disconnect()
  }
}

seedRecipes()
