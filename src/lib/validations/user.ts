// @ts-nocheck
import { z } from 'zod';

export const createUserSchema = z.object({
  firstName: z
    .string()
    .min(1, 'First name is required')
    .max(50, 'First name must be under 50 characters'),
  lastName: z
    .string()
    .min(1, 'Last name is required')
    .max(50, 'Last name must be under 50 characters'),
  email: z.string().email('Please enter a valid email address'),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters')
    .max(100, 'Password must be under 100 characters'),
  role: z.enum(['CLIENT', 'INTERNAL_USER', 'MANAGER'], {
    message: 'Please select a valid user role'
  }),
  department: z.string().optional()
});

export type CreateUserFormData = z.infer<typeof createUserSchema>;
