import { z } from 'zod';
import { i18n, media, str, safeUrl } from './common.js';

/** Tous les champs sont facultatifs : l'admin envoie uniquement les blocs modifiés */
const o = (shape) => z.object(shape).partial().optional();
const t = (max) => i18n(max).optional();
const s = (max) => str(max).optional();
const m = media.optional();
const heading = o({ title: t(160), subtitle: t(400) });
const cta = o({ label: t(80), link: safeUrl(300).optional() });

export const settingsSchema = z
  .object({
    company: o({
      name: s(120),
      yearsExperience: z.number().int().min(0).max(200).optional(),
      shortName: s(60),
      slogan: t(160),
      logo: m,
      logoLight: m,
      favicon: m,
      rc: s(80),
      ninea: s(80),
      address: t(300),
      city: s(80),
      country: t(80),
      phone: s(40),
      phone2: s(40),
      whatsapp: s(20).refine((v) => !v || /^\d{8,15}$/.test(v), {
        message: 'Numéro WhatsApp : chiffres uniquement, indicatif compris (ex. 221774397427).',
      }),
      emailPublic: z.union([z.literal(''), z.string().trim().toLowerCase().email()]).optional(),
      emailInbox: z.union([z.literal(''), z.string().trim().toLowerCase().email()]).optional(),
      hours: t(400),
      mapEmbedUrl: safeUrl(2000).optional(),
      mapLink: safeUrl(2000).optional(),
      socials: o({
        facebook: safeUrl(300).optional(),
        linkedin: safeUrl(300).optional(),
        instagram: safeUrl(300).optional(),
        tiktok: safeUrl(300).optional(),
        youtube: safeUrl(300).optional(),
        x: safeUrl(300).optional(),
      }),
    }),
    hero: o({
      eyebrow: t(120),
      title: t(160),
      subtitle: t(200),
      text: t(800),
      videoPortrait: m,
      videoLandscape: m,
      poster: m,
      overlayOpacity: z.number().min(0).max(1).optional(),
      ctaPrimary: cta,
      ctaSecondary: cta,
    }),
    about: o({
      heading,
      title: t(200),
      body: t(6000),
      sloganText: t(1500),
      extra: t(1500),
      images: z.array(media).max(12).optional(),
    }),
    stats: z
      .array(
        z.object({
          kind: z.enum(['', 'years']).optional().default(''),
          value: z.number().min(0).max(1e9),
          suffix: str(10).optional().default(''),
          label: i18n(80),
          icon: str(60).optional().default(''),
        })
      )
      .max(8)
      .optional(),
    sections: o({
      services: heading,
      formations: heading,
      realisations: heading,
      partners: heading,
      contact: heading,
      invoice: heading,
    }),
    footer: o({ about: t(800), copyright: t(200) }),
    invoice: o({
      prefix: s(12).refine((v) => !v || /^[A-Z0-9-]{1,12}$/i.test(v), { message: 'Préfixe invalide.' }),
      tvaRate: z.number().min(0).max(100).optional(),
      currency: s(10),
      defaultDueDays: z.number().int().min(0).max(365).optional(),
      paymentTerms: t(400),
      paymentMethods: z
        .array(
          z.object({
            label: str(60).min(1, 'Nom du moyen de paiement obligatoire.'),
            details: str(300).optional().default(''),
            active: z.boolean().optional().default(true),
          })
        )
        .max(12)
        .optional(),
      bankDetails: s(600),
      mobileMoney: s(200),
      thanks: t(200),
      legalMentions: t(600),
      showLogo: z.boolean().optional(),
      accentColor: s(9).refine((v) => !v || /^#[0-9a-f]{6}$/i.test(v), { message: 'Couleur invalide.' }),
    }),
    formationsPage: o({ signupIntro: t(800), emailSubject: t(160) }),
    seo: o({
      title: t(120),
      description: t(320),
      keywords: t(400),
      ogImage: m,
      googleSiteVerification: s(120),
      gaMeasurementId: s(30),
    }),
  })
  .strict();
