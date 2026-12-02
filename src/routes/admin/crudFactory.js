import { Router } from 'express';
import { asyncHandler, notFound, uniqueSlug, escapeRegex, AppError } from '../../utils/http.js';
import { validateBody } from '../../middleware/validate.js';
import { reorderSchema } from '../../validators/content.js';
import { compact } from '../../utils/merge.js';
import { logActivity } from '../../utils/activity.js';

/**
 * Fabrique un routeur CRUD complet pour un contenu éditable :
 * GET / · GET /:id · POST / · PUT /:id · DELETE /:id · PATCH /reorder
 *
 * @param {object} o
 * @param {import('mongoose').Model} o.Model
 * @param {import('zod').ZodObject} o.schema
 * @param {string} o.entity       Nom lisible pour le journal
 * @param {(body) => string} [o.slugSource]  Texte servant à générer le slug
 * @param {string} [o.populate]
 * @param {string[]} [o.searchFields]
 * @param {(doc) => Promise<void>} [o.beforeDelete]
 */
export function crudRouter({ Model, schema, entity, slugSource, populate, searchFields = [], beforeDelete }) {
  const router = Router();
  const hasSlug = Boolean(Model.schema.path('slug'));

  router.get(
    '/',
    asyncHandler(async (req, res) => {
      const filter = {};
      if (req.query.active === 'true') filter.active = true;
      if (req.query.active === 'false') filter.active = false;
      if (req.query.q && searchFields.length) {
        const rx = new RegExp(escapeRegex(String(req.query.q).slice(0, 100)), 'i');
        filter.$or = searchFields.map((f) => ({ [f]: rx }));
      }
      let q = Model.find(filter).sort({ order: 1, createdAt: -1 });
      if (populate) q = q.populate(populate);
      res.json({ items: await q.lean() });
    })
  );

  router.get(
    '/:id',
    asyncHandler(async (req, res) => {
      let q = Model.findById(req.params.id);
      if (populate) q = q.populate(populate);
      const doc = await q.lean();
      if (!doc) throw notFound(entity);
      res.json({ item: doc });
    })
  );

  router.post(
    '/',
    validateBody(schema),
    asyncHandler(async (req, res) => {
      const data = compact(req.body);
      if (hasSlug) {
        const base = data.slug || (slugSource ? slugSource(data) : '');
        if (!base) throw new AppError(400, 'Le titre (français) est obligatoire.');
        data.slug = await uniqueSlug(Model, base);
      }
      if (data.order === undefined) {
        const last = await Model.findOne().sort({ order: -1 }).select('order').lean();
        data.order = (last?.order ?? -1) + 1;
      }
      const doc = await Model.create(data);
      await logActivity(req, 'création', entity, doc);
      res.status(201).json({ item: doc });
    })
  );

  router.put(
    '/:id',
    validateBody(schema.partial()),
    asyncHandler(async (req, res) => {
      const doc = await Model.findById(req.params.id);
      if (!doc) throw notFound(entity);
      const data = compact(req.body);
      if (hasSlug && data.slug && data.slug !== doc.slug) {
        data.slug = await uniqueSlug(Model, data.slug, doc._id);
      }
      doc.set(data);
      await doc.save();
      await logActivity(req, 'modification', entity, doc);
      res.json({ item: doc });
    })
  );

  router.patch(
    '/reorder',
    validateBody(reorderSchema),
    asyncHandler(async (req, res) => {
      await Model.bulkWrite(
        req.body.ids.map((id, index) => ({ updateOne: { filter: { _id: id }, update: { $set: { order: index } } } }))
      );
      await logActivity(req, 'réorganisation', entity, null, `${req.body.ids.length} éléments`);
      res.json({ ok: true });
    })
  );

  router.delete(
    '/:id',
    asyncHandler(async (req, res) => {
      const doc = await Model.findById(req.params.id);
      if (!doc) throw notFound(entity);
      if (beforeDelete) await beforeDelete(doc);
      await doc.deleteOne();
      await logActivity(req, 'suppression', entity, doc);
      res.json({ ok: true });
    })
  );

  return router;
}
