import { NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { randomUUID } from 'crypto';
import { prisma } from '@/app/lib/prisma';
import { getCurrentUser } from '@/app/lib/auth/user';
import {
  productSchema,
  MAX_IMAGE_SIZE,
  ALLOWED_IMAGE_TYPES,
} from '@/app/lib/schemas/product';

const PRODUCT_DIR = path.join(process.cwd(), 'uploads', 'products');

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const cursor = searchParams.get('cursor');
  const take = Math.min(Number(searchParams.get('take')) || 20, 50);
  const q = (searchParams.get('q') ?? '').trim();

  const where =
    q.length >= 2
      ? { OR: [{ title: { contains: q } }, { description: { contains: q } }] }
      : {};

  const items = await prisma.product.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: { images: { orderBy: { order: 'asc' } } },
    take: take + 1,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
  });

  const hasMore = items.length > take;

  return NextResponse.json({
    items: hasMore ? items.slice(0, take) : items,
    hasMore,
  });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Не авторизован' }, { status: 401 });
  }

  if (user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Доступ запрещён' }, { status: 403 });
  }

  const contentType = request.headers.get('content-type') ?? '';

  let title: unknown;
  let description: unknown;
  let price: unknown;
  let files: File[] = [];

  if (contentType.includes('multipart/form-data')) {
    const form = await request.formData();
    title = form.get('title');
    description = form.get('description') ?? undefined;
    price = form.get('price');
    files = form.getAll('images').filter((f): f is File => f instanceof File);
  } else {
    const body = await request.json();
    title = body?.title;
    description = body?.description;
    price = body?.price;
    if (Array.isArray(body?.images)) {
      files = body.images.filter((f: unknown): f is File => f instanceof File);
    }
  }

  const parsed = productSchema.safeParse({
    title,
    description,
    price,
    images: files,
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0].message },
      { status: 400 },
    );
  }

  for (const file of files) {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: 'Допустимы JPG, PNG, WEBP' },
        { status: 400 },
      );
    }
    if (file.size > MAX_IMAGE_SIZE) {
      return NextResponse.json({ error: 'Файл больше 5 МБ' }, { status: 400 });
    }
  }

  await mkdir(PRODUCT_DIR, { recursive: true });

  const urls: string[] = [];

  for (const file of files) {
    const ext = file.name.split('.').pop()?.toLowerCase() ?? 'jpg';
    const filename = `${randomUUID()}.${ext}`;
    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(path.join(PRODUCT_DIR, filename), buffer);
    urls.push(`/api/uploads/${filename}`);
  }

  const product = await prisma.product.create({
    data: {
      title: parsed.data.title,
      description: parsed.data.description,
      price: parsed.data.price,
      authorId: user.id,
      images: {
        create: urls.map((url, order) => ({ url, order })),
      },
    },
    include: { images: true },
  });

  return NextResponse.json({ product });
}
