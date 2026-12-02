import { Router } from 'express';
import { Admin } from '../../models/index.js';
import { asyncHandler, AppError, notFound } from '../../utils/http.js';
import { validateBody } from '../../middleware/validate.js';
import { createAdminSchema, updateAdminSchema, resetPasswordSchema } from '../../validators/admin.js';
import { logActivity } from '../../utils/activity.js';

/** Gestion des comptes — réservée au super-administrateur */
const router = Router();

async function assertNotLastSuperadmin(admin) {
  if (admin.role !== 'superadmin') return;
  const others = await Admin.countDocuments({ role: 'superadmin', active: true, _id: { $ne: admin._id } });
  if (others === 0) throw new AppError(400, 'Impossible : il doit rester au moins un super-administrateur actif.');
}

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const items = await Admin.find().sort({ createdAt: 1 });
    res.json({ items: items.map((a) => a.toSafeJSON()) });
  })
);

router.post(
  '/',
  validateBody(createAdminSchema),
  asyncHandler(async (req, res) => {
    if (await Admin.exists({ email: req.body.email })) throw new AppError(409, 'Cet e-mail est déjà utilisé.');
    const admin = new Admin({ name: req.body.name, email: req.body.email, role: req.body.role, mustChangePassword: true });
    await admin.setPassword(req.body.password);
    await admin.save();
    await logActivity(req, 'création', 'Administrateur', admin, admin.email);
    res.status(201).json({ item: admin.toSafeJSON() });
  })
);

router.put(
  '/:id',
  validateBody(updateAdminSchema),
  asyncHandler(async (req, res) => {
    const admin = await Admin.findById(req.params.id);
    if (!admin) throw notFound('Administrateur');
    const demoting = req.body.role === 'editor' || req.body.active === false;
    if (demoting) await assertNotLastSuperadmin(admin);
    if (String(admin._id) === String(req.admin._id) && req.body.active === false) {
      throw new AppError(400, 'Vous ne pouvez pas désactiver votre propre compte.');
    }
    if (req.body.name !== undefined) admin.name = req.body.name;
    if (req.body.role !== undefined && req.body.role !== admin.role) {
      admin.role = req.body.role;
      admin.tokenVersion += 1;
    }
    if (req.body.active !== undefined && req.body.active !== admin.active) {
      admin.active = req.body.active;
      admin.tokenVersion += 1;
    }
    await admin.save();
    await logActivity(req, 'modification', 'Administrateur', admin, admin.email);
    res.json({ item: admin.toSafeJSON() });
  })
);

router.post(
  '/:id/reset-password',
  validateBody(resetPasswordSchema),
  asyncHandler(async (req, res) => {
    const admin = await Admin.findById(req.params.id);
    if (!admin) throw notFound('Administrateur');
    await admin.setPassword(req.body.password);
    admin.mustChangePassword = true;
    admin.tokenVersion += 1;
    await admin.save();
    await logActivity(req, 'réinitialisation mot de passe', 'Administrateur', admin, admin.email);
    res.json({ ok: true });
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const admin = await Admin.findById(req.params.id);
    if (!admin) throw notFound('Administrateur');
    if (String(admin._id) === String(req.admin._id)) throw new AppError(400, 'Vous ne pouvez pas supprimer votre propre compte.');
    await assertNotLastSuperadmin(admin);
    await admin.deleteOne();
    await logActivity(req, 'suppression', 'Administrateur', admin, admin.email);
    res.json({ ok: true });
  })
);

export default router;
