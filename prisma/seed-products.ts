import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const admin = await prisma.user.findUnique({
    where: { email: 'admin@example.com' },
  });
  if (!admin) throw new Error('Админ не найден');

  await prisma.product.deleteMany();

  for (let i = 1; i <= 200; i++) {
    await prisma.product.create({
      data: {
        title: `Товар-${i}`,
        price: (((i - 1) % 10) + 1) * 100,
        authorId: admin.id,
      },
    });
  }

  console.log('Товары созданы: 200');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
