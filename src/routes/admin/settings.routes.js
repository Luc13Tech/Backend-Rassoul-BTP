import { Router } from 'express';
import { getSettings } from '../../models/index.js';
import { asyncHandler } from '../../utils/http.js';
import { validateBody } from '../../middleware/validate.js';
import { settingsSchema } from '../../validators/settings.js';
import { flattenForSet } from '../../utils/merge.js';
import { logActivity } from '../../utils/activity.js';

const router = Router();

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const settings = await getSettings();
    res.json({ item: settings });
  })
);

/** Mise à jour partielle : seuls les blocs envoyés sont modifiés */
router.put(
  '/',
  validateBody(settingsSchema),
  asyncHandler(async (req, res) => {
    const settings = await getSettings();
    const paths = flattenForSet(req.body);
    for (const [path, value] of Object.entries(paths)) settings.set(path, value);
    await settings.save();
    await logActivity(req, 'modification', 'Paramètres', settings, Object.keys(req.body).join(', '));
    res.json({ item: settings });
  })
);

export default router;
