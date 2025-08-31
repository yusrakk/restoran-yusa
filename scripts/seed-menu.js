const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function seedMenu() {
  try {
    // Data menu sample
    const menus = [
      {
        name: 'Nasi Goreng Spesial',
        description: 'Nasi goreng dengan telur, ayam, dan sayuran segar',
        price: 25000
      },
      {
        name: 'Mie Ayam Bakso',
        description: 'Mie ayam dengan bakso sapi dan pangsit goreng',
        price: 20000
      },
      {
        name: 'Gado-gado Jakarta',
        description: 'Sayuran segar dengan bumbu kacang khas Jakarta',
        price: 18000
      },
      {
        name: 'Soto Ayam',
        description: 'Soto ayam dengan kuah kuning dan pelengkapnya',
        price: 22000
      },
      {
        name: 'Rendang Daging',
        description: 'Rendang daging sapi dengan bumbu rempah tradisional',
        price: 35000
      },
      {
        name: 'Ayam Bakar Taliwang',
        description: 'Ayam bakar dengan bumbu khas Lombok',
        price: 28000
      },
      {
        name: 'Pecel Lele',
        description: 'Lele goreng dengan sambal dan lalapan',
        price: 15000
      },
      {
        name: 'Es Teh Manis',
        description: 'Minuman teh manis segar',
        price: 5000
      },
      {
        name: 'Jus Jeruk',
        description: 'Jus jeruk segar tanpa gula tambahan',
        price: 12000
      },
      {
        name: 'Kopi Tubruk',
        description: 'Kopi tubruk tradisional dengan gula',
        price: 8000
      }
    ];

    // Insert menu ke database
    for (const menu of menus) {
      // Check if menu already exists
      const existingMenu = await prisma.menu.findFirst({
        where: { name: menu.name }
      });

      if (!existingMenu) {
        const createdMenu = await prisma.menu.create({
          data: menu
        });
        console.log(`✅ Created menu: ${createdMenu.name} - Rp ${createdMenu.price}`);
      } else {
        console.log(`⚠️  Menu already exists: ${menu.name}`);
      }
    }

    console.log('🎉 Menu seeding completed!');
  } catch (error) {
    console.error('❌ Error seeding menu:', error);
  } finally {
    await prisma.$disconnect();
  }
}

seedMenu();
