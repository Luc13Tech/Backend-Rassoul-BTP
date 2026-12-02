import mongoose from 'mongoose';

const { Schema } = mongoose;

/** Texte bilingue français / anglais */
export const I18n = new Schema(
  {
    fr: { type: String, default: '', trim: true },
    en: { type: String, default: '', trim: true },
  },
  { _id: false }
);

/** Média (image ou vidéo) — Cloudinary ou URL externe */
export const MediaSchema = new Schema(
  {
    url: { type: String, default: '', trim: true },
    publicId: { type: String, default: '', trim: true },
    resourceType: { type: String, enum: ['image', 'video'], default: 'image' },
    width: Number,
    height: Number,
    alt: { type: I18n, default: () => ({}) },
  },
  { _id: false }
);

/** Champs communs aux contenus ordonnables et masquables */
export const orderable = {
  order: { type: Number, default: 0, index: true },
  active: { type: Boolean, default: true, index: true },
};

export const i18nDefault = () => ({ fr: '', en: '' });
