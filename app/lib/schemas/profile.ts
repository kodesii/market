import { z } from 'zod';

export const profileSchema = z.object({
  name: z.string().trim().min(1, 'Введите имя').max(50, 'Имя слишком длинное'),
  email: z
    .string()
    .trim()
    .email('Введите корректный email')
    .max(254, 'Слишком длинный email'),
});

export const passwordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(1, 'Введите текущий пароль')
      .max(100, 'Пароль слишком длинный'),
    newPassword: z
      .string()
      .min(6, 'Пароль слишком короткий')
      .max(100, 'Пароль слишком длинный'),
    confirmPassword: z
      .string()
      .min(1, 'Повторите пароль')
      .max(100, 'Пароль слишком длинный'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Пароли не совпадают',
    path: ['confirmPassword'],
  });

export type ProfileInput = z.infer<typeof profileSchema>;
export type PasswordInput = z.infer<typeof passwordSchema>;
