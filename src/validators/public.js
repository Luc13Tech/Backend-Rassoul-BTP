import { z } from 'zod';
import { str, optStr, objectId } from './common.js';

const phone = str(30).regex(/^[+\d\s().-]{6,30}$/, 'Numéro de téléphone invalide.');
const optionalEmail = z.union([z.literal(''), z.string().trim().toLowerCase().email('Adresse e-mail invalide.').max(160)]);

/** Formulaires publics : contact, demande de devis, inscription à une formation */
export const messageSchema = z
  .object({
    type: z.enum(['contact', 'devis', 'inscription']),
    name: str(120).min(2, 'Le nom est obligatoire.'),
    email: optionalEmail.optional().default(''),
    phone: phone,
    company: optStr(160),
    city: optStr(120),
    subject: optStr(200),
    service: optStr(160),
    formation: objectId.optional(),
    level: optStr(80),
    schedule: optStr(120),
    paymentPlan: optStr(80),
    message: optStr(4000),
    locale: z.enum(['fr', 'en']).optional().default('fr'),
    // Champ piège anti-robots : doit rester vide
    website: z.string().max(500).optional(),
  })
  .superRefine((v, ctx) => {
    if (v.type === 'inscription' && !v.formation) {
      ctx.addIssue({ code: 'custom', path: ['formation'], message: 'Choisissez une formation.' });
    }
    if (v.type !== 'inscription' && (!v.message || v.message.length < 5)) {
      ctx.addIssue({ code: 'custom', path: ['message'], message: 'Le message est trop court.' });
    }
  });

const dateStr = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date invalide (AAAA-MM-JJ).')
  .optional()
  .or(z.literal(''));

/** Facture publique : le serveur recalcule tous les montants */
export const invoiceSchema = z.object({
  client: z.object({
    name: str(160).min(2, 'Le nom du client est obligatoire.'),
    address: optStr(400),
    contact: optStr(160),
    ninea: optStr(60),
  }),
  object: optStr(300),
  emissionDate: dateStr,
  dueDate: dateStr,
  lines: z
    .array(
      z.object({
        description: str(400).min(1, 'Description obligatoire.'),
        quantity: z.number().positive('Quantité invalide.').max(1_000_000),
        unitPrice: z.number().min(0).max(10_000_000_000),
      })
    )
    .min(1, 'Ajoutez au moins une ligne.')
    .max(100),
  applyTva: z.boolean().optional().default(true),
  locale: z.enum(['fr', 'en']).optional().default('fr'),
  website: z.string().max(500).optional(),
});
