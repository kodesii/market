import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().trim().min(1, 'Введите имя').max(50, 'Имя слишком длинное'),
  email: z
    .string()
    .trim()
    .email('Введите корректный email')
    .max(254, 'Слишком длинный email'),
  password: z
    .string()
    .min(6, 'Пароль слишком короткий')
    .max(100, 'Пароль слишком длинный'),
});

export type RegisterInput = z.infer<typeof registerSchema>;
