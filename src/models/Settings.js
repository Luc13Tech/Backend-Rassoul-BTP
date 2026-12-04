import mongoose from 'mongoose';
import { I18n, MediaSchema, i18nDefault } from './shared.js';

const { Schema } = mongoose;
const i18n = { type: I18n, default: i18nDefault };
const media = { type: MediaSchema, default: () => ({}) };

const SectionHeading = new Schema({ title: i18n, subtitle: i18n }, { _id: false });
const heading = { type: SectionHeading, default: () => ({}) };

const Cta = new Schema({ label: i18n, link: { type: String, default: '' } }, { _id: false });

const Stat = new Schema(
  {
    // kind = 'years' : la valeur suit automatiquement company.yearsExperience
    kind: { type: String, enum: ['', 'years'], default: '' },
    value: { type: Number, default: 0 },
    suffix: { type: String, default: '' },
    label: i18n,
    icon: { type: String, default: '' },
  },
  { _id: false }
);

/**
 * Paramètres globaux du site — document unique (key = "main").
 * Tout ce qui est affiché hors listes (services, formations…) est ici.
 */
const PaymentMethod = new Schema(
  {
    label: { type: String, required: true, trim: true },
    details: { type: String, default: '', trim: true },
    active: { type: Boolean, default: true },
  },
  { _id: false }
);

const SettingsSchema = new Schema(
  {
    key: { type: String, default: 'main', unique: true },
    /** Migrations de données déjà appliquées (voir src/migrations.js) */
    migrations: { type: [String], default: [] },

    company: {
      name: { type: String, default: 'RASSOUL BTP Services' },
      /** Nombre d'années d'expérience : remplace {annees} dans tous les textes du site */
      yearsExperience: { type: Number, default: 5, min: 0, max: 200 },
      shortName: { type: String, default: 'RASSOUL BTP' },
      slogan: i18n,
      logo: media,
      logoLight: media,
      favicon: media,
      rc: { type: String, default: '' },
      ninea: { type: String, default: '' },
      address: i18n,
      city: { type: String, default: 'Dakar' },
      country: i18n,
      phone: { type: String, default: '' },
      phone2: { type: String, default: '' },
      whatsapp: { type: String, default: '' },
      emailPublic: { type: String, default: '' },
      emailInbox: { type: String, default: '' },
      hours: i18n,
      mapEmbedUrl: { type: String, default: '' },
      mapLink: { type: String, default: '' },
      socials: {
        facebook: { type: String, default: '' },
        linkedin: { type: String, default: '' },
        instagram: { type: String, default: '' },
        tiktok: { type: String, default: '' },
        youtube: { type: String, default: '' },
        x: { type: String, default: '' },
      },
    },

    hero: {
      eyebrow: i18n,
      title: i18n,
      subtitle: i18n,
      text: i18n,
      videoPortrait: media,
      videoLandscape: media,
      poster: media,
      overlayOpacity: { type: Number, default: 0.55, min: 0, max: 1 },
      ctaPrimary: { type: Cta, default: () => ({}) },
      ctaSecondary: { type: Cta, default: () => ({}) },
    },

    about: {
      heading,
      title: i18n,
      body: i18n,
      sloganText: i18n,
      extra: i18n,
      images: { type: [MediaSchema], default: [] },
    },

    stats: { type: [Stat], default: [] },

    sections: {
      services: heading,
      formations: heading,
      realisations: heading,
      partners: heading,
      contact: heading,
      invoice: heading,
    },

    footer: {
      about: i18n,
      copyright: i18n,
    },

    invoice: {
      prefix: { type: String, default: 'FACT' },
      tvaRate: { type: Number, default: 18, min: 0, max: 100 },
      currency: { type: String, default: 'FCFA' },
      defaultDueDays: { type: Number, default: 30, min: 0, max: 365 },
      paymentTerms: i18n,
      /** Moyens de paiement affichés sur les factures (Wave, Orange Money, carte…) */
      paymentMethods: { type: [PaymentMethod], default: [] },
      // Anciens champs, conservés pour les factures émises avant la liste ci-dessus
      bankDetails: { type: String, default: '' },
      mobileMoney: { type: String, default: '' },
      thanks: i18n,
      legalMentions: i18n,
      showLogo: { type: Boolean, default: true },
      accentColor: { type: String, default: '#E8701A' },
    },

    formationsPage: {
      signupIntro: i18n,
      emailSubject: i18n,
    },

    seo: {
      title: i18n,
      description: i18n,
      keywords: i18n,
      ogImage: media,
      googleSiteVerification: { type: String, default: '' },
      gaMeasurementId: { type: String, default: '' },
    },
  },
  { timestamps: true, minimize: false }
);

export const Settings = mongoose.model('Settings', SettingsSchema);

export async function getSettings() {
  let doc = await Settings.findOne({ key: 'main' });
  if (!doc) doc = await Settings.create({ key: 'main' });
  return doc;
}
