const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function createKepalaToko() {
  try {
    // Hash password
    const hashedPassword = await bcrypt.hash('password123', 10);
    
    // Buat akun kepala toko
    const kepalaToko = await prisma.user.create({
      data: {
        name: 'Fitra',
        email: 'fitra@restoran.com',
        password: hashedPassword,
        role: 'KEPALA_TOKO'
      }
    });
    
    console.log('Kepala Toko berhasil dibuat:', {
      id: kepalaToko.id,
      name: kepalaToko.name,
      email: kepalaToko.email,
      role: kepalaToko.role
    });
    
  } catch (error) {
    if (error.code === 'P2002') {
      console.log('Email sudah terdaftar!');
    } else {
      console.error('Error:', error);
    }
  } finally {
    await prisma.$disconnect();
  }
}

createKepalaToko();
