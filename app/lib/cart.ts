import { prisma } from './prisma';

export const MAX_CART_QUANTITY = 99;

export async function getCartItems(userId: string) {
  return prisma.cartItem.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    include: {
      product: {
        include: { images: { orderBy: { order: 'asc' } } },
      },
    },
  });
}

export async function getCartCount(userId: string) {
  const result = await prisma.cartItem.aggregate({
    where: { userId },
    _sum: { quantity: true },
  });
  return result._sum.quantity ?? 0;
}
