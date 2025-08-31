const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  // Ganti data di bawah sesuai kebutuhan
  const password = await bcrypt.hash('password123', 10); // ganti password sesuai keinginan
  
  // Delete existing kepala toko user if exists
  await prisma.user.deleteMany({
    where: {
      email: 'kepala@restoran.com'
    }
  });
  
  const user = await prisma.user.create({
    data: {
      name: 'Kepala Toko',
      email: 'kepala@restoran.com',
      password: password,
      role: 'KEPALA_TOKO', // atau 'KASIR', 'WAITER', 'KOKI'
    },
  });
  console.log('User kepala toko created:', user);
}

main()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect());
