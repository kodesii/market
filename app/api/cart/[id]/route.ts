import { NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';
import { getSessionUserId } from '@/app/lib/auth/session';
import { getCartItems, MAX_CART_QUANTITY } from '@/app/lib/cart';

type Props = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: Request, { params }: Props) {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ error: 'Не авторизован' }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json();
  const quantity = Number(body?.quantity);

  if (
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    quantity > MAX_CART_QUANTITY
  ) {
    return NextResponse.json(
      { error: `Количество от 1 до ${MAX_CART_QUANTITY}` },
      { status: 400 },
    );
  }

  const item = await prisma.cartItem.findUnique({ where: { id } });
  if (!item || item.userId !== userId) {
    return NextResponse.json({ error: 'Не найдено' }, { status: 404 });
  }

  await prisma.cartItem.update({
    where: { id },
    data: { quantity },
  });

  const items = await getCartItems(userId);

  return NextResponse.json({ items });
}

export async function DELETE(_request: Request, { params }: Props) {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ error: 'Не авторизован' }, { status: 401 });
  }

  const { id } = await params;

  const item = await prisma.cartItem.findUnique({ where: { id } });
  if (!item || item.userId !== userId) {
    return NextResponse.json({ error: 'Не найдено' }, { status: 404 });
  }

  await prisma.cartItem.delete({ where: { id } });

  const items = await getCartItems(userId);

  return NextResponse.json({ items });
}
