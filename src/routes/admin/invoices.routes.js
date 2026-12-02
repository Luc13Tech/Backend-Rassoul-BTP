import { Router } from 'express';
import { Invoice } from '../../models/index.js';
import { asyncHandler, notFound, paginate, escapeRegex, AppError } from '../../utils/http.js';
import { validateBody } from '../../middleware/validate.js';
import { cancelInvoiceSchema } from '../../validators/admin.js';
import { invoiceSchema } from '../../validators/public.js';
import { createInvoice } from '../../services/invoices.js';
import { logActivity } from '../../utils/activity.js';

const router = Router();

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { page, limit, skip } = paginate(req.query);
    const filter = {};
    if (['emise', 'annulee'].includes(req.query.status)) filter.status = req.query.status;
    if (req.query.year && /^\d{4}$/.test(req.query.year)) filter.year = Number(req.query.year);
    if (req.query.q) {
      const rx = new RegExp(escapeRegex(String(req.query.q).slice(0, 100)), 'i');
      filter.$or = [{ number: rx }, { 'client.name': rx }, { 'client.contact': rx }, { 'client.ninea': rx }];
    }
    const [items, total, sums] = await Promise.all([
      Invoice.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).select('-company').lean(),
      Invoice.countDocuments(filter),
      Invoice.aggregate([
        { $match: { ...filter, status: 'emise' } },
        { $group: { _id: null, total: { $sum: '$total' }, count: { $sum: 1 } } },
      ]),
    ]);
    res.json({ items, total, page, pages: Math.ceil(total / limit), sum: sums[0]?.total || 0 });
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const doc = await Invoice.findById(req.params.id).lean();
    if (!doc) throw notFound('Facture');
    res.json({ item: doc });
  })
);

/** L'administration peut aussi émettre une facture */
router.post(
  '/',
  validateBody(invoiceSchema),
  asyncHandler(async (req, res) => {
    const invoice = await createInvoice(req.body);
    await logActivity(req, 'création', 'Facture', invoice, invoice.number);
    res.status(201).json({ item: invoice });
  })
);

/** Une facture n'est jamais supprimée : elle est annulée (traçabilité comptable) */
router.patch(
  '/:id/cancel',
  validateBody(cancelInvoiceSchema),
  asyncHandler(async (req, res) => {
    const doc = await Invoice.findById(req.params.id);
    if (!doc) throw notFound('Facture');
    if (doc.status === 'annulee') throw new AppError(400, 'Cette facture est déjà annulée.');
    doc.status = 'annulee';
    doc.cancelReason = req.body.reason;
    await doc.save();
    await logActivity(req, 'annulation', 'Facture', doc, doc.number);
    res.json({ item: doc });
  })
);

export default router;
