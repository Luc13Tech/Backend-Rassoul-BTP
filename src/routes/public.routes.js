import { Router } from 'express';
import {
  getSettings, Service, Formation, Category, Realisation, Partner, Message, nextSequence,
} from '../models/index.js';
import { asyncHandler, notFound, AppError } from '../utils/http.js';
import { validateBody } from '../middleware/validate.js';
import { messageSchema, invoiceSchema } from '../validators/public.js';
import { formLimiter, invoiceLimiter } from '../middleware/rateLimits.js';
import { createInvoice } from '../services/invoices.js';
import { env } from '../config/env.js';

const router = Router();

/** Cache court côté navigateur/CDN pour les lectures publiques */
const cache = (seconds) => (_req, res, next) => {
  res.set('Cache-Control', `public, max-age=${seconds}, stale-while-revalidate=${seconds * 4}`);
  next();
};

const ACTIVE = { active: true };
const SORT = { order: 1, createdAt: -1 };

/** Paramètres publics (sans horodatages internes) */
async function publicSettings() {
  const s = (await getSettings()).toObject();
  delete s._id;
  delete s.__v;
  delete s.key;
  delete s.createdAt;
  return s;
}

/* ─── Lecture ───────────────────────────────────────────── */
router.get(
  '/site',
  cache(60),
  asyncHandler(async (_req, res) => {
    res.json({ settings: await publicSettings() });
  })
);

/** Tout ce dont la page d'accueil a besoin en une seule requête */
router.get(
  '/home',
  cache(60),
  asyncHandler(async (_req, res) => {
    const [settings, services, formations, realisations, categories, partners] = await Promise.all([
      publicSettings(),
      Service.find(ACTIVE).sort(SORT).select('-description -gallery').lean(),
      Formation.find(ACTIVE).sort(SORT).select('-description -gallery').lean(),
      Realisation.find(ACTIVE).sort({ featured: -1, ...SORT }).limit(9).populate('category', 'slug name').lean(),
      Category.find(ACTIVE).sort(SORT).lean(),
      Partner.find(ACTIVE).sort(SORT).lean(),
    ]);
    res.json({ settings, services, formations, realisations, categories, partners });
  })
);

router.get(
  '/services',
  cache(60),
  asyncHandler(async (_req, res) => {
    res.json({ items: await Service.find(ACTIVE).sort(SORT).lean() });
  })
);

router.get(
  '/services/:slug',
  cache(60),
  asyncHandler(async (req, res) => {
    const item = await Service.findOne({ slug: String(req.params.slug), ...ACTIVE }).lean();
    if (!item) throw notFound('Service');
    const others = await Service.find({ ...ACTIVE, _id: { $ne: item._id } }).sort(SORT).limit(4).select('slug title summary icon cover').lean();
    res.json({ item, others });
  })
);

router.get(
  '/formations',
  cache(60),
  asyncHandler(async (_req, res) => {
    res.json({ items: await Formation.find(ACTIVE).sort({ isPack: -1, ...SORT }).lean() });
  })
);

router.get(
  '/formations/:slug',
  cache(60),
  asyncHandler(async (req, res) => {
    const item = await Formation.findOne({ slug: String(req.params.slug), ...ACTIVE }).lean();
    if (!item) throw notFound('Formation');
    const others = await Formation.find({ ...ACTIVE, _id: { $ne: item._id } }).sort(SORT).limit(4).select('slug title price priceLabel duration cover isPack software').lean();
    res.json({ item, others });
  })
);

router.get(
  '/categories',
  cache(120),
  asyncHandler(async (_req, res) => {
    res.json({ items: await Category.find(ACTIVE).sort(SORT).lean() });
  })
);

router.get(
  '/realisations',
  cache(60),
  asyncHandler(async (req, res) => {
    const filter = { ...ACTIVE };
    if (req.query.category) {
      const cat = await Category.findOne({ slug: String(req.query.category) }).select('_id').lean();
      if (!cat) return res.json({ items: [] });
      filter.category = cat._id;
    }
    const items = await Realisation.find(filter).sort({ featured: -1, ...SORT }).populate('category', 'slug name').lean();
    res.json({ items });
  })
);

router.get(
  '/realisations/:slug',
  cache(60),
  asyncHandler(async (req, res) => {
    const item = await Realisation.findOne({ slug: String(req.params.slug), ...ACTIVE }).populate('category', 'slug name').lean();
    if (!item) throw notFound('Réalisation');
    res.json({ item });
  })
);

router.get(
  '/partners',
  cache(120),
  asyncHandler(async (_req, res) => {
    res.json({ items: await Partner.find(ACTIVE).sort(SORT).lean() });
  })
);

/* ─── Formulaires ───────────────────────────────────────── */
const REF_PREFIX = { contact: 'CTC', devis: 'DEV', inscription: 'INS' };

router.post(
  '/messages',
  formLimiter,
  validateBody(messageSchema),
  asyncHandler(async (req, res) => {
    const { website, ...data } = req.body;
    // Robot détecté (champ piège rempli) : réponse neutre, rien n'est enregistré
    if (website) return res.status(201).json({ reference: 'OK' });

    if (data.type === 'inscription') {
      const formation = await Formation.findOne({ _id: data.formation, ...ACTIVE }).select('title').lean();
      if (!formation) throw new AppError(400, 'Formation introuvable.');
      data.formationTitle = formation.title?.fr || '';
    } else {
      delete data.formation;
    }
    const year = new Date().getUTCFullYear();
    const seq = await nextSequence(`message-${data.type}-${year}`);
    data.reference = `${REF_PREFIX[data.type]}-${year}-${String(seq).padStart(4, '0')}`;
    const doc = await Message.create(data);
    res.status(201).json({ reference: doc.reference });
  })
);

router.post(
  '/invoices',
  invoiceLimiter,
  validateBody(invoiceSchema),
  asyncHandler(async (req, res) => {
    if (req.body.website) throw new AppError(400, 'Requête refusée.');
    const invoice = await createInvoice(req.body);
    res.status(201).json({ item: invoice });
  })
);

/* ─── SEO : sitemap.xml ─────────────────────────────────── */
router.get(
  '/sitemap.xml',
  cache(3600),
  asyncHandler(async (_req, res) => {
    const base = env.clientUrl;
    const [services, formations, realisations] = await Promise.all([
      Service.find(ACTIVE).select('slug updatedAt').lean(),
      Formation.find(ACTIVE).select('slug updatedAt').lean(),
      Realisation.find(ACTIVE).select('slug updatedAt').lean(),
    ]);
    const statics = ['', '/a-propos', '/services', '/formations', '/realisations', '/partenaires', '/facture', '/contact'];
    const urls = [
      ...statics.map((p) => ({ loc: `${base}${p}`, priority: p === '' ? '1.0' : '0.8' })),
      ...services.map((d) => ({ loc: `${base}/services/${d.slug}`, lastmod: d.updatedAt, priority: '0.7' })),
      ...formations.map((d) => ({ loc: `${base}/formations/${d.slug}`, lastmod: d.updatedAt, priority: '0.7' })),
      ...realisations.map((d) => ({ loc: `${base}/realisations/${d.slug}`, lastmod: d.updatedAt, priority: '0.6' })),
    ];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <xhtml:link rel="alternate" hreflang="fr" href="${u.loc}"/>
    <xhtml:link rel="alternate" hreflang="en" href="${u.loc}${u.loc.includes('?') ? '&amp;' : '?'}lang=en"/>${
      u.lastmod ? `\n    <lastmod>${new Date(u.lastmod).toISOString().slice(0, 10)}</lastmod>` : ''
    }
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;
    res.type('application/xml').send(xml);
  })
);

export default router;
