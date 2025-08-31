const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function main() {
  const ingredients = [
    {
      name: 'Beras Premium',
      stock: 25,
      unit: 'kg',
      category: 'Karbohidrat',
      minimumStock: 10,
      price: 15000
    },
    {
      name: 'Ayam Segar',
      stock: 15,
      unit: 'kg',
      category: 'Protein',
      minimumStock: 5,
      price: 35000
    },
    {
      name: 'Minyak Goreng',
      stock: 3,
      unit: 'L',
      category: 'Minyak',
      minimumStock: 5,
      price: 18000
    },
    {
      name: 'Telur Ayam',
      stock: 0,
      unit: 'kg',
      category: 'Protein',
      minimumStock: 3,
      price: 28000
    },
    {
      name: 'Cabai Merah',
      stock: 8,
      unit: 'kg',
      category: 'Sayuran',
      minimumStock: 3,
      price: 45000
    },
    {
      name: 'Kentang',
      stock: 12,
      unit: 'kg',
      category: 'Sayuran',
      minimumStock: 5,
      price: 12000
    },
    {
      name: 'Garam',
      stock: 2,
      unit: 'kg',
      category: 'Bumbu',
      minimumStock: 1,
      price: 8000
    },
    {
      name: 'Gula Pasir',
      stock: 5,
      unit: 'kg',
      category: 'Pemanis',
      minimumStock: 3,
      price: 14000
    },
    {
      name: 'Bawang Merah',
      stock: 7,
      unit: 'kg',
      category: 'Bumbu',
      minimumStock: 2,
      price: 25000
    },
    {
      name: 'Bawang Putih',
      stock: 4,
      unit: 'kg',
      category: 'Bumbu',
      minimumStock: 2,
      price: 30000
    }
  ]

  // Delete existing data first
  await prisma.ingredient.deleteMany()

  for (const ingredient of ingredients) {
    await prisma.ingredient.create({
      data: ingredient
    })
  }

  console.log('Ingredient seeding completed!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
