import { z } from 'zod';

export const productSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Введите название')
    .max(200, 'Слишком длинное название'),
  description: z
    .string()
    .trim()
    .max(2000, 'Слишком длинное описание')
    .optional(),
  price: z.coerce
    .number()
    .int()
    .min(0, 'Цена не может быть отрицательной')
    .max(1000000, 'Слишком большая цена'),
});

export type ProductInput = z.input<typeof productSchema>;
export type ProductOutput = z.output<typeof productSchema>;
