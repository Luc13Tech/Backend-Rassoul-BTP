import { Settings } from './models/index.js';
import { tokenizeYears } from './utils/years.js';

/**
 * Migrations de données appliquées une seule fois au démarrage (idempotentes).
 * Chaque migration est notée dans settings.migrations ; rien n'est jamais supprimé.
 */

const TEXT_PATHS = ['hero.text', 'hero.subtitle', 'about.body', 'about.extra', 'about.sloganText', 'footer.about', 'seo.description'];

const MIGRATIONS = [
  {
    id: 'years-token-v1',
    run(raw, set) {
      const stat = (raw.stats || []).find((s) => s.icon === 'award' || /exp/i.test(s.label?.fr || ''));
      const years = Number(raw.company?.yearsExperience ?? stat?.value ?? 5) || 5;
      set['company.yearsExperience'] = years;
      if (raw.stats?.length) {
        set.stats = raw.stats.map((s) => (s === stat ? { ...s, kind: 'years', value: years } : { kind: '', ...s }));
      }
      for (const path of TEXT_PATHS) {
        const val = path.split('.').reduce((o, k) => o?.[k], raw);
        if (!val) continue;
        for (const lang of ['fr', 'en']) {
          const next = tokenizeYears(val[lang], years);
          if (next !== val[lang]) set[`${path}.${lang}`] = next;
        }
      }
    },
  },
  {
    id: 'payment-methods-v1',
    run(raw, set) {
      if (raw.invoice?.paymentMethods?.length) return;
      const methods = [
        { label: 'Wave', details: '', active: true },
        { label: 'Orange Money', details: '', active: true },
      ];
      if (raw.invoice?.mobileMoney) methods.push({ label: 'Mobile Money', details: raw.invoice.mobileMoney, active: true });
      else methods.push({ label: 'Mobile Money', details: '', active: true });
      methods.push({ label: 'Carte bancaire', details: '', active: true });
      methods.push({ label: 'Virement bancaire', details: raw.invoice?.bankDetails || '', active: Boolean(raw.invoice?.bankDetails) });
      set['invoice.paymentMethods'] = methods;
    },
  },
];

export async function runMigrations() {
  const raw = await Settings.collection.findOne({ key: 'main' });
  if (!raw) return;
  const done = new Set(raw.migrations || []);
  const applied = [];
  for (const m of MIGRATIONS) {
    if (done.has(m.id)) continue;
    const set = {};
    m.run(raw, set);
    await Settings.collection.updateOne({ key: 'main' }, { $set: set, $addToSet: { migrations: m.id } });
    applied.push(m.id);
  }
  if (applied.length) console.log(`[migrations] appliquées : ${applied.join(', ')}`);
}

