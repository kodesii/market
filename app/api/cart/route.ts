import { NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';
import { getSessionUserId } from '@/app/lib/auth/session';
import { getCartItems, MAX_CART_QUANTITY } from '@/app/lib/cart';

export async function GET() {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ error: 'Не авторизован' }, { status: 401 });
  }

  const items = await getCartItems(userId);

  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ error: 'Не авторизован' }, { status: 401 });
  }

  const body = await request.json();
  const productId = typeof body?.productId === 'string' ? body.productId : '';
  const quantity = Number.isInteger(body?.quantity) ? body.quantity : 1;

  if (!productId) {
    return NextResponse.json({ error: 'Не указан товар' }, { status: 400 });
  }

  if (quantity < 1 || quantity > MAX_CART_QUANTITY) {
    return NextResponse.json(
      { error: `Количество от 1 до ${MAX_CART_QUANTITY}` },
      { status: 400 },
    );
  }

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) {
    return NextResponse.json({ error: 'Товар не найден' }, { status: 404 });
  }

  const existing = await prisma.cartItem.findUnique({
    where: { userId_productId: { userId, productId } },
  });

  if (existing) {
    const nextQuantity = Math.min(
      existing.quantity + quantity,
      MAX_CART_QUANTITY,
    );
    await prisma.cartItem.update({
      where: { id: existing.id },
      data: { quantity: nextQuantity },
    });
  } else {
    await prisma.cartItem.create({
      data: { userId, productId, quantity },
    });
  }

  const items = await getCartItems(userId);

  return NextResponse.json({ items });
}

export async function DELETE() {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ error: 'Не авторизован' }, { status: 401 });
  }

  await prisma.cartItem.deleteMany({ where: { userId } });

  return NextResponse.json({ items: [] });
}
