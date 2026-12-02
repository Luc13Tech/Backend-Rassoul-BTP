import { Router } from 'express';
import { requireAuth, requirePasswordChanged, requireRole } from '../../middleware/auth.js';
import { csrfGuard } from '../../middleware/csrf.js';
import {
  Service, Formation, Category, Realisation, Partner, Message, Invoice, ActivityLog,
} from '../../models/index.js';
import { serviceSchema, formationSchema, categorySchema, realisationSchema, partnerSchema } from '../../validators/content.js';
import { asyncHandler, AppError, paginate } from '../../utils/http.js';
import { crudRouter } from './crudFactory.js';
import settingsRoutes from './settings.routes.js';
import messagesRoutes from './messages.routes.js';
import invoicesRoutes from './invoices.routes.js';
import mediaRoutes from './media.routes.js';
import adminsRoutes from './admins.routes.js';

const router = Router();

router.use(csrfGuard, requireAuth, requirePasswordChanged);
router.use((_req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

/* ─── Tableau de bord ───────────────────────────────────── */
router.get(
  '/dashboard',
  asyncHandler(async (_req, res) => {
    const startOfMonth = new Date();
    startOfMonth.setUTCDate(1);
    startOfMonth.setUTCHours(0, 0, 0, 0);
    const [
      services, formations, realisations, partners,
      newMessages, messagesByType, invoicesMonth, latestMessages, latestInvoices,
    ] = await Promise.all([
      Service.countDocuments(),
      Formation.countDocuments(),
      Realisation.countDocuments(),
      Partner.countDocuments(),
      Message.countDocuments({ status: 'nouveau' }),
      Message.aggregate([{ $group: { _id: '$type', count: { $sum: 1 } } }]),
      Invoice.aggregate([
        { $match: { status: 'emise', createdAt: { $gte: startOfMonth } } },
        { $group: { _id: null, count: { $sum: 1 }, total: { $sum: '$total' } } },
      ]),
      Message.find().sort({ createdAt: -1 }).limit(6).select('reference type name phone status createdAt formationTitle').lean(),
      Invoice.find().sort({ createdAt: -1 }).limit(6).select('number client.name total status createdAt').lean(),
    ]);
    res.json({
      counts: { services, formations, realisations, partners, newMessages },
      messagesByType: Object.fromEntries(messagesByType.map((m) => [m._id, m.count])),
      invoicesMonth: invoicesMonth[0] || { count: 0, total: 0 },
      latestMessages,
      latestInvoices,
    });
  })
);

/* ─── Contenus éditables ────────────────────────────────── */
const titleFr = (b) => b.title?.fr;

router.use('/services', crudRouter({
  Model: Service, schema: serviceSchema, entity: 'Service', slugSource: titleFr, searchFields: ['title.fr', 'title.en'],
}));

router.use('/formations', crudRouter({
  Model: Formation, schema: formationSchema, entity: 'Formation', slugSource: titleFr,
  searchFields: ['title.fr', 'title.en', 'software'],
}));

router.use('/categories', crudRouter({
  Model: Category, schema: categorySchema, entity: 'Catégorie', slugSource: (b) => b.name?.fr,
  beforeDelete: async (doc) => {
    const used = await Realisation.countDocuments({ category: doc._id });
    if (used) throw new AppError(409, `Catégorie utilisée par ${used} réalisation(s) : réaffectez-les d’abord.`);
  },
}));

router.use('/realisations', crudRouter({
  Model: Realisation, schema: realisationSchema, entity: 'Réalisation', slugSource: titleFr,
  populate: 'category', searchFields: ['title.fr', 'title.en', 'client', 'location'],
}));

router.use('/partners', crudRouter({
  Model: Partner, schema: partnerSchema, entity: 'Partenaire', searchFields: ['name'],
}));

router.use('/settings', settingsRoutes);
router.use('/messages', messagesRoutes);
router.use('/invoices', invoicesRoutes);
router.use('/media', mediaRoutes);
router.use('/admins', requireRole('superadmin'), adminsRoutes);

/* ─── Journal d'activité ────────────────────────────────── */
router.get(
  '/logs',
  requireRole('superadmin'),
  asyncHandler(async (req, res) => {
    const { page, limit, skip } = paginate({ ...req.query, limit: req.query.limit || 50 });
    const [items, total] = await Promise.all([
      ActivityLog.find().sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      ActivityLog.countDocuments(),
    ]);
    res.json({ items, total, page, pages: Math.ceil(total / limit) });
  })
);

export default router;
