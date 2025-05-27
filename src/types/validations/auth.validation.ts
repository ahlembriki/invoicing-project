import { z } from 'zod';

export const LoginSchema = z.object({
  email: z.string().email({ message: 'auth.errors.invalid_email' }),
  password: z.string().min(1, { message: 'auth.errors.invalid_password' })
});

export const RegisterSchema = z
  .object({
    username: z
      .string()
      .regex(/^[a-zA-Z0-9_]+$/, {
        message: 'auth.errors.invalid_username_format',
      })
      .min(3, {
        message: 'auth.errors.username_min_length',
      }),
    email: z.string().email({ message: 'auth.errors.invalid_email' }),
    password: z
      .string()
      .min(8, { message: 'auth.errors.password_min_length' })
      .regex(/^[a-zA-Z0-9]+$/, { message: 'auth.errors.password_format' }),
    confirmPassword: z.string().optional()
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'auth.errors.passwords_dont_match',
    path: ['confirmPassword']
  });

