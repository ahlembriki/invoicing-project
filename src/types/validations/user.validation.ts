import { z } from 'zod';

const baseUserSchema = z.object({
  firstName: z
    .string()
    .min(3, { message: 'auth.errors.firstname_min_length' })
    .max(25, { message: 'auth.errors.firstname_max_length' })
    .regex(/^[a-zA-Z\s]+$/, {
      message: 'auth.errors.firstname_format'
    }),
  lastName: z
    .string()
    .min(3, { message: 'auth.errors.lastname_min_length' })
    .max(25, { message: 'auth.errors.lastname_max_length' })
    .regex(/^[a-zA-Z\s]+$/, {
      message: 'auth.errors.lastname_format'
    }),
  email: z.string().email({ message: 'auth.errors.invalid_email' }),




  dateOfBirth: z.string().refine(
    (date) => {
      const birthDate = new Date(date);
      const today = new Date();

      const age = today.getFullYear() - birthDate.getFullYear();
      const isBirthdayPassed =
        today.getMonth() > birthDate.getMonth() ||
        (today.getMonth() === birthDate.getMonth() && today.getDate() >= birthDate.getDate());

      return age > 13 || (age === 13 && isBirthdayPassed);
    },
    {
      message: 'auth.errors.user_min_age'
    }
  ),
  username: z
    .string()
    .regex(/^[a-zA-Z0-9_]+$/, {
      message: 'auth.errors.invalid_username_format',
    })
    .min(3, {
      message: 'auth.errors.username_min_length',
    }),
  roleId: z.number({ message: 'auth.errors.role_required' })
});

const createUserSchema = baseUserSchema
  .extend({
    password: z
      .string()
      .regex(/^[a-zA-Z0-9]+$/, { message: 'auth.errors.password_format' })
      .min(8, { message: 'auth.errors.password_min_length' }),
    confirmPassword: z.string().optional()
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'auth.errors.passwords_dont_match',
    path: ['confirmPassword']
  });


// Helper function for password validation
const isPasswordValid = (data: { password?: string; confirmPassword?: string }) => {
  if (!data.password) return true; // Skip validation if password is not provided
  return data.password === data.confirmPassword; // Validate only if password is provided
};

const updateUserSchema = baseUserSchema
  .extend({
    password: z
      .string()
      .regex(/^[a-zA-Z0-9]+$/, { message: 'auth.errors.password_format' })
      .min(8, { message: 'auth.errors.password_min_length' })
      .optional(),
    confirmPassword: z.string().optional()
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'auth.errors.passwords_dont_match',
    path: ['confirmPassword']
  });


const chageProfileSchema = z.object({
  firstName: z
    .string()
    .min(3, { message: 'auth.errors.firstname_min_length' })
    .max(25, { message: 'auth.errors.firstname_max_length' })
    .regex(/^[a-zA-Z\s]+$/, {
      message: 'auth.errors.firstname_format'
    }),
  lastName: z
    .string()
    .min(3, { message: 'auth.errors.lastname_min_length' })
    .max(25, { message: 'auth.errors.lastname_max_length' })
    .regex(/^[a-zA-Z\s]+$/, {
      message: 'auth.errors.lastname_format'
    }),
  email: z.string().email({ message: 'auth.errors.invalid_email' }),




  dateOfBirth: z.string().refine(
    (date) => {
      const birthDate = new Date(date);
      const today = new Date();

      const age = today.getFullYear() - birthDate.getFullYear();
      const isBirthdayPassed =
        today.getMonth() > birthDate.getMonth() ||
        (today.getMonth() === birthDate.getMonth() && today.getDate() >= birthDate.getDate());

      return age > 13 || (age === 13 && isBirthdayPassed);
    },
    {
      message: 'auth.errors.user_min_age'
    }
  ),
  username: z
    .string()
    .regex(/^[a-zA-Z0-9_]+$/, {
      message: 'auth.errors.invalid_username_format',
    })
    .min(3, {
      message: 'auth.errors.username_min_length',
    }),
});


const chagePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, { message: 'auth.errors.invalid_current_password' }),
    newPassword: z
      .string()
      .regex(/^[a-zA-Z0-9]+$/, { message: 'auth.errors.new_password_format' })
      .min(8, { message: 'auth.errors.new_password_min_length' }),
    confirmPassword: z.string().optional()
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'auth.errors.passwords_dont_match',
    path: ['confirmPassword']
  });

  const resetPasswordSchema = z
  .object({
    newPassword: z
      .string()
      .regex(/^[a-zA-Z0-9]+$/, { message: 'auth.errors.new_password_format' })
      .min(8, { message: 'auth.errors.new_password_min_length' }),
    confirmPassword: z.string().optional()
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'auth.errors.passwords_dont_match',
    path: ['confirmPassword']
  });


  
const forgotPasswordSchema = z.object({

  email: z.string().email({ message: 'auth.errors.invalid_email' }),
});

export { baseUserSchema, createUserSchema, chagePasswordSchema, updateUserSchema, chageProfileSchema,resetPasswordSchema,forgotPasswordSchema };
