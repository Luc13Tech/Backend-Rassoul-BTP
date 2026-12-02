import { z } from 'zod';
import { email, password, str } from './common.js';

export const loginSchema = z.object({
  email,
  password: z.string().min(1).max(128),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1).max(128),
    newPassword: password,
  })
  .refine((v) => v.currentPassword !== v.newPassword, {
    path: ['newPassword'],
    message: 'Le nouveau mot de passe doit être différent de l’ancien.',
  });

export const createAdminSchema = z.object({
  name: str(80).min(2),
  email,
  password,
  role: z.enum(['superadmin', 'editor']).default('editor'),
});

export const updateAdminSchema = z.object({
  name: str(80).min(2).optional(),
  role: z.enum(['superadmin', 'editor']).optional(),
  active: z.boolean().optional(),
});

export const resetPasswordSchema = z.object({ password });

export const messageUpdateSchema = z.object({
  status: z.enum(['nouveau', 'lu', 'traite', 'archive']).optional(),
  notes: z.string().trim().max(4000).optional(),
});

export const cancelInvoiceSchema = z.object({
  reason: z.string().trim().min(3, 'Indiquez le motif d’annulation.').max(400),
});

export const mediaSignatureSchema = z.object({
  resourceType: z.enum(['image', 'video']).default('image'),
  folder: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]{1,40}$/i)
    .default('divers'),
});

export const mediaRegisterSchema = z.object({
  publicId: z.string().trim().min(1).max(300),
  resourceType: z.enum(['image', 'video']).default('image'),
  originalName: z.string().trim().max(200).optional(),
});
