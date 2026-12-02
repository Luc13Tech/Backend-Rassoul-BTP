import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { Admin } from '../models/index.js';
import { asyncHandler, AppError } from '../utils/http.js';
import { validateBody } from '../middleware/validate.js';
import { loginSchema, changePasswordSchema } from '../validators/admin.js';
import { loginLimiter } from '../middleware/rateLimits.js';
import { csrfGuard } from '../middleware/csrf.js';
import { issueSession, clearSession, requireAuth } from '../middleware/auth.js';
import { logActivity } from '../utils/activity.js';

const router = Router();
router.use(csrfGuard);
router.use((_req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

const MAX_FAILS = 5;
const LOCK_MS = 15 * 60 * 1000;
// Hash factice : temps de réponse identique que le compte existe ou non
const DUMMY_HASH = bcrypt.hashSync('compte-inexistant', 12);

router.post(
  '/login',
  loginLimiter,
  validateBody(loginSchema),
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const admin = await Admin.findOne({ email }).select('+passwordHash +failedLogins +lockUntil');
    const invalid = new AppError(401, 'E-mail ou mot de passe incorrect.');

    if (!admin) {
      await bcrypt.compare(password, DUMMY_HASH);
      throw invalid;
    }
    if (admin.lockUntil && admin.lockUntil > new Date()) {
      throw new AppError(423, 'Compte temporairement verrouillé après plusieurs échecs. Réessayez dans 15 minutes.');
    }
    const ok = await admin.checkPassword(password);
    if (!ok) {
      admin.failedLogins = (admin.failedLogins || 0) + 1;
      if (admin.failedLogins >= MAX_FAILS) {
        admin.lockUntil = new Date(Date.now() + LOCK_MS);
        admin.failedLogins = 0;
      }
      await admin.save();
      throw invalid;
    }
    if (!admin.active) throw new AppError(403, 'Ce compte est désactivé.');

    admin.failedLogins = 0;
    admin.lockUntil = undefined;
    admin.lastLoginAt = new Date();
    await admin.save();
    const token = issueSession(res, admin);
    req.admin = admin;
    await logActivity(req, 'connexion', 'Session', admin, admin.email);
    res.json({ admin: admin.toSafeJSON(), token });
  })
);

router.post('/logout', (_req, res) => {
  clearSession(res);
  res.json({ ok: true });
});

router.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json({ admin: req.admin.toSafeJSON() });
  })
);

router.post(
  '/change-password',
  requireAuth,
  validateBody(changePasswordSchema),
  asyncHandler(async (req, res) => {
    const admin = await Admin.findById(req.admin._id).select('+passwordHash');
    if (!(await admin.checkPassword(req.body.currentPassword))) {
      throw new AppError(400, 'Mot de passe actuel incorrect.');
    }
    await admin.setPassword(req.body.newPassword);
    admin.mustChangePassword = false;
    admin.tokenVersion += 1; // déconnecte les autres sessions
    await admin.save();
    const token = issueSession(res, admin);
    await logActivity(req, 'changement mot de passe', 'Session', admin, admin.email);
    res.json({ admin: admin.toSafeJSON(), token });
  })
);

/** Déconnecte toutes les sessions ouvertes de ce compte */
router.post(
  '/logout-all',
  requireAuth,
  asyncHandler(async (req, res) => {
    req.admin.tokenVersion += 1;
    await req.admin.save();
    clearSession(res);
    res.json({ ok: true });
  })
);

export default router;
