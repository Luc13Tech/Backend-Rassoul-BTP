import { ActivityLog } from '../models/index.js';

/** Enregistre une action d'administration (n'interrompt jamais la requête) */
export async function logActivity(req, action, entity, doc, label) {
  try {
    await ActivityLog.create({
      admin: req.admin?._id,
      adminEmail: req.admin?.email,
      action,
      entity,
      entityId: doc?._id ? String(doc._id) : undefined,
      label: label ?? doc?.title?.fr ?? doc?.name?.fr ?? doc?.name ?? doc?.number ?? undefined,
    });
  } catch (err) {
    console.warn('[journal] écriture impossible :', err.message);
  }
}
