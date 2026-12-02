import { z } from 'zod';
import mongoose from 'mongoose';

export const str = (max = 500) => z.string().trim().max(max);
export const optStr = (max = 500) => str(max).optional().default('');

/** URL sûre : vide, relative (/…), http(s) ou mailto/tel/wa — jamais javascript: */
export const safeUrl = (max = 2000) =>
  str(max).refine((v) => v === '' || /^(https?:\/\/|\/(?!\/)|mailto:|tel:|#)/i.test(v), {
    message: 'URL invalide.',
  });

export const i18n = (max = 500) =>
  z
    .object({
      fr: str(max).optional().default(''),
      en: str(max).optional().default(''),
    })
    .default({ fr: '', en: '' });

export const media = z
  .object({
    url: safeUrl().optional().default(''),
    publicId: optStr(300),
    resourceType: z.enum(['image', 'video']).optional().default('image'),
    width: z.number().int().nonnegative().optional(),
    height: z.number().int().nonnegative().optional(),
    alt: i18n(200).optional(),
  })
  .default({});

export const gallery = z.array(media).max(60).default([]);

export const objectId = z
  .string()
  .refine((v) => mongoose.isValidObjectId(v), { message: 'Identifiant invalide.' });

export const orderable = {
  order: z.number().int().min(0).max(100000).optional(),
  active: z.boolean().optional(),
  featured: z.boolean().optional(),
};

export const slugInput = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug invalide (lettres, chiffres et tirets).')
  .max(80)
  .optional();

export const email = z.string().trim().toLowerCase().email('Adresse e-mail invalide.').max(160);

export const password = z
  .string()
  .min(12, 'Le mot de passe doit contenir au moins 12 caractères.')
  .max(128)
  .refine((v) => /[a-z]/.test(v) && /[A-Z]/.test(v) && /\d/.test(v), {
    message: 'Le mot de passe doit contenir une minuscule, une majuscule et un chiffre.',
  });
