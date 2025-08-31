const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function seedEmployees() {
  try {
    // Data karyawan sample
    const employees = [
      {
        name: 'Budi Santoso',
        email: 'budi@restoran.com',
        password: 'password123',
        role: 'KASIR'
      },
      {
        name: 'Siti Aminah',
        email: 'siti@restoran.com',
        password: 'password123',
        role: 'WAITER'
      },
      {
        name: 'Joko Widodo',
        email: 'joko@restoran.com',
        password: 'password123',
        role: 'KOKI'
      },
      {
        name: 'Andi Setiawan',
        email: 'andi@restoran.com',
        password: 'password123',
        role: 'WAITER'
      },
      {
        name: 'Maya Sari',
        email: 'maya@restoran.com',
        password: 'password123',
        role: 'KASIR'
      }
    ];

    // Hash password dan insert ke database
    for (const employee of employees) {
      const hashedPassword = await bcrypt.hash(employee.password, 10);
      
      // Check if user already exists
      const existingUser = await prisma.user.findUnique({
        where: { email: employee.email }
      });

      if (!existingUser) {
        const user = await prisma.user.create({
          data: {
            name: employee.name,
            email: employee.email,
            password: hashedPassword,
            role: employee.role
          }
        });
        console.log(`✅ Created employee: ${user.name} (${user.role})`);
      } else {
        console.log(`⚠️  Employee already exists: ${employee.email}`);
      }
    }

    console.log('🎉 Seeding completed!');
  } catch (error) {
    console.error('❌ Error seeding employees:', error);
  } finally {
    await prisma.$disconnect();
  }
}

seedEmployees();
