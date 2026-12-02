import mongoose from 'mongoose';
import { I18n, MediaSchema, orderable, i18nDefault } from './shared.js';

const { Schema } = mongoose;
const i18n = { type: I18n, default: i18nDefault };
const media = { type: MediaSchema, default: () => ({}) };
const gallery = { type: [MediaSchema], default: [] };
const slug = { type: String, required: true, unique: true, lowercase: true, trim: true };

/* ─── Services ──────────────────────────────────────────── */
const ServiceSchema = new Schema(
  {
    slug,
    icon: { type: String, default: 'hard-hat' },
    title: i18n,
    summary: i18n,
    description: i18n,
    features: { type: [I18n], default: [] },
    cover: media,
    gallery,
    featured: { type: Boolean, default: false },
    ...orderable,
  },
  { timestamps: true }
);

/* ─── Formations (y compris le Pack) ────────────────────── */
const FormationSchema = new Schema(
  {
    slug,
    isPack: { type: Boolean, default: false },
    badge: i18n,
    title: i18n,
    software: { type: String, default: '' },
    summary: i18n,
    description: i18n,
    price: { type: Number, default: 0, min: 0 },
    priceLabel: i18n,
    priceNote: i18n,
    monthly: { type: Number, default: 0, min: 0 },
    duration: i18n,
    program: { type: [I18n], default: [] },
    highlights: { type: [I18n], default: [] },
    cover: media,
    gallery,
    featured: { type: Boolean, default: false },
    ...orderable,
  },
  { timestamps: true }
);

/* ─── Catégories de réalisations ────────────────────────── */
const CategorySchema = new Schema(
  {
    slug,
    name: i18n,
    ...orderable,
  },
  { timestamps: true }
);

/* ─── Réalisations ──────────────────────────────────────── */
const RealisationSchema = new Schema(
  {
    slug,
    title: i18n,
    description: i18n,
    category: { type: Schema.Types.ObjectId, ref: 'Category', index: true },
    client: { type: String, default: '' },
    location: { type: String, default: '' },
    year: { type: String, default: '' },
    cover: media,
    gallery,
    featured: { type: Boolean, default: false },
    ...orderable,
  },
  { timestamps: true }
);

/* ─── Partenaires ───────────────────────────────────────── */
const PartnerSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    logo: media,
    website: { type: String, default: '' },
    description: i18n,
    ...orderable,
  },
  { timestamps: true }
);

export const Service = mongoose.model('Service', ServiceSchema);
export const Formation = mongoose.model('Formation', FormationSchema);
export const Category = mongoose.model('Category', CategorySchema);
export const Realisation = mongoose.model('Realisation', RealisationSchema);
export const Partner = mongoose.model('Partner', PartnerSchema);
