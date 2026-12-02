import { Router } from 'express';
import { Message } from '../../models/index.js';
import { asyncHandler, notFound, paginate, escapeRegex } from '../../utils/http.js';
import { validateBody } from '../../middleware/validate.js';
import { messageUpdateSchema } from '../../validators/admin.js';
import { logActivity } from '../../utils/activity.js';

const router = Router();

function buildFilter(query) {
  const filter = {};
  if (['contact', 'devis', 'inscription'].includes(query.type)) filter.type = query.type;
  if (['nouveau', 'lu', 'traite', 'archive'].includes(query.status)) filter.status = query.status;
  if (query.q) {
    const rx = new RegExp(escapeRegex(String(query.q).slice(0, 100)), 'i');
    filter.$or = [{ name: rx }, { email: rx }, { phone: rx }, { reference: rx }, { formationTitle: rx }, { subject: rx }];
  }
  return filter;
}

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { page, limit, skip } = paginate(req.query);
    const filter = buildFilter(req.query);
    const [items, total] = await Promise.all([
      Message.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Message.countDocuments(filter),
    ]);
    res.json({ items, total, page, pages: Math.ceil(total / limit) });
  })
);

/** Export CSV (Excel) des messages filtrés */
router.get(
  '/export.csv',
  asyncHandler(async (req, res) => {
    const items = await Message.find(buildFilter(req.query)).sort({ createdAt: -1 }).limit(5000).lean();
    const cols = ['reference', 'type', 'status', 'createdAt', 'name', 'phone', 'email', 'company', 'city', 'service', 'formationTitle', 'level', 'schedule', 'paymentPlan', 'subject', 'message', 'notes'];
    const esc = (v) => {
      let s = v instanceof Date ? v.toISOString() : String(v ?? '');
      // Neutralise les formules Excel (injection CSV)
      if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
      return `"${s.replace(/"/g, '""')}"`;
    };
    const csv = [cols.join(';'), ...items.map((it) => cols.map((c) => esc(it[c])).join(';'))].join('\r\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="messages-rassoul-btp.csv"');
    res.send(`﻿${csv}`);
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const doc = await Message.findById(req.params.id);
    if (!doc) throw notFound('Message');
    if (doc.status === 'nouveau') {
      doc.status = 'lu';
      await doc.save();
    }
    res.json({ item: doc });
  })
);

router.patch(
  '/:id',
  validateBody(messageUpdateSchema),
  asyncHandler(async (req, res) => {
    const doc = await Message.findById(req.params.id);
    if (!doc) throw notFound('Message');
    if (req.body.status) doc.status = req.body.status;
    if (req.body.notes !== undefined) doc.notes = req.body.notes;
    doc.handledBy = req.admin._id;
    await doc.save();
    await logActivity(req, 'modification', 'Message', doc, doc.reference);
    res.json({ item: doc });
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const doc = await Message.findById(req.params.id);
    if (!doc) throw notFound('Message');
    await doc.deleteOne();
    await logActivity(req, 'suppression', 'Message', doc, doc.reference);
    res.json({ ok: true });
  })
);

export default router;
