import { z } from 'zod';

export const registerSchema = z.object({
  username: z.string().min(3).max(50),
  password: z.string().min(6).max(50),
  nickname: z.string().optional(),
  email: z.string().email().optional(),
});

export const loginSchema = z.object({
  username: z.string(),
  password: z.string(),
});

export const createUserSchema = registerSchema;

export const updateUserSchema = z.object({
  nickname: z.string().optional(),
  email: z.string().email().optional(),
  is_active: z.boolean().optional(),
});

export const roleSchema = z.object({
  name: z.string().min(2),
  code: z.string().min(2),
  description: z.string().optional(),
});

export const permissionSchema = z.object({
  name: z.string().min(2),
  code: z.string().min(2),
  description: z.string().optional(),
});
