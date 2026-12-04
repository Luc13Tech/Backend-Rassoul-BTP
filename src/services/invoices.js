import { Invoice, getSettings, nextSequence } from '../models/index.js';
import { amountInWords } from '../utils/numberToWords.js';
import { AppError } from '../utils/http.js';

const round = (n) => Math.round(n);

function parseDate(value, fallback) {
  if (!value) return fallback;
  const d = new Date(`${value}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) throw new AppError(400, 'Date invalide.');
  return d;
}

/** Calcule les montants côté serveur (jamais confiés au navigateur) */
export function computeTotals(lines, tvaRate, applyTva = true) {
  const computed = lines.map((l) => ({
    description: l.description,
    quantity: l.quantity,
    unitPrice: l.unitPrice,
    total: round(l.quantity * l.unitPrice),
  }));
  const subtotal = computed.reduce((s, l) => s + l.total, 0);
  const rate = applyTva ? tvaRate : 0;
  const tva = round((subtotal * rate) / 100);
  return { lines: computed, subtotal, tvaRate: rate, tva, total: subtotal + tva };
}

/** Crée une facture numérotée (préfixe-ANNÉE-0001), avec une copie figée de l'en-tête */
export async function createInvoice(input) {
  const settings = await getSettings();
  const cfg = settings.invoice;
  const company = settings.company;
  const L = input.locale === 'en' ? 'en' : 'fr';
  const pick = (i18n) => (i18n?.[L] || i18n?.fr || '').trim();

  const emissionDate = parseDate(input.emissionDate, new Date());
  const defaultDue = new Date(emissionDate.getTime() + (cfg.defaultDueDays ?? 30) * 864e5);
  const dueDate = parseDate(input.dueDate, defaultDue);
  if (dueDate < emissionDate) throw new AppError(400, 'La date d’échéance précède la date d’émission.');

  const totals = computeTotals(input.lines, cfg.tvaRate ?? 18, input.applyTva !== false);
  const year = emissionDate.getUTCFullYear();
  const prefix = (cfg.prefix || 'FACT').toUpperCase();
  const seq = await nextSequence(`invoice-${year}`);
  const number = `${prefix}-${year}-${String(seq).padStart(4, '0')}`;

  const invoice = await Invoice.create({
    number,
    year,
    seq,
    locale: L,
    client: input.client,
    object: input.object,
    emissionDate,
    dueDate,
    ...totals,
    totalInWords: amountInWords(totals.total, L),
    currency: cfg.currency || 'FCFA',
    company: {
      name: company.name,
      slogan: pick(company.slogan),
      logoUrl: cfg.showLogo === false ? '' : company.logo?.url || '',
      rc: company.rc,
      ninea: company.ninea,
      address: pick(company.address),
      email: company.emailPublic,
      phone: company.phone,
      paymentTerms: pick(cfg.paymentTerms),
      paymentMethods: (cfg.paymentMethods || [])
        .filter((m) => m.active !== false && m.label)
        .map((m) => ({ label: m.label, details: m.details || '' })),
      bankDetails: cfg.paymentMethods?.length ? '' : cfg.bankDetails,
      mobileMoney: cfg.paymentMethods?.length ? '' : cfg.mobileMoney,
      thanks: pick(cfg.thanks),
      legalMentions: pick(cfg.legalMentions),
      accentColor: cfg.accentColor,
    },
  });
  return invoice;
}
