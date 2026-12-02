import { z } from 'zod';
import { i18n, media, gallery, orderable, slugInput, str, optStr, safeUrl, objectId } from './common.js';

export const serviceSchema = z.object({
  slug: slugInput,
  icon: optStr(60),
  title: i18n(160),
  summary: i18n(600),
  description: i18n(8000),
  features: z.array(i18n(300)).max(40).default([]),
  cover: media,
  gallery,
  ...orderable,
});

export const formationSchema = z.object({
  slug: slugInput,
  isPack: z.boolean().optional(),
  badge: i18n(60),
  title: i18n(160),
  software: optStr(80),
  summary: i18n(600),
  description: i18n(8000),
  price: z.number().min(0).max(100_000_000).default(0),
  priceLabel: i18n(120),
  priceNote: i18n(200),
  monthly: z.number().min(0).max(100_000_000).default(0),
  duration: i18n(120),
  program: z.array(i18n(300)).max(60).default([]),
  highlights: z.array(i18n(300)).max(40).default([]),
  cover: media,
  gallery,
  ...orderable,
});

export const categorySchema = z.object({
  slug: slugInput,
  name: i18n(80),
  ...orderable,
});

export const realisationSchema = z.object({
  slug: slugInput,
  title: i18n(200),
  description: i18n(8000),
  category: objectId.nullable().optional(),
  client: optStr(160),
  location: optStr(160),
  year: optStr(20),
  cover: media,
  gallery,
  ...orderable,
});

export const partnerSchema = z.object({
  name: str(120).min(1, 'Le nom est obligatoire.'),
  logo: media,
  website: safeUrl().optional().default(''),
  description: i18n(600),
  ...orderable,
});

export const reorderSchema = z.object({
  ids: z.array(objectId).min(1).max(500),
});
