import { allowedOrigins } from '../config/env.js';

const SAFE = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * Protection CSRF pour les routes authentifiées par cookie :
 * - l'en-tête Origin (s'il est présent) doit appartenir à la liste autorisée ;
 * - l'en-tête personnalisé X-Requested-With est obligatoire (impossible à envoyer
 *   depuis un formulaire tiers sans passer la vérification CORS).
 */
export function csrfGuard(req, res, next) {
  if (SAFE.has(req.method)) return next();
  const origin = req.get('origin');
  if (origin && !allowedOrigins.includes(origin.replace(/\/$/, ''))) {
    return res.status(403).json({ error: 'Origine non autorisée.' });
  }
  if (req.get('x-requested-with') !== 'XMLHttpRequest') {
    return res.status(403).json({ error: 'Requête refusée.' });
  }
  next();
}
