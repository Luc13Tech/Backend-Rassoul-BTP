const SAFE = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * Protection CSRF des routes d'administration :
 * l'en-tête personnalisé X-Requested-With est obligatoire. Un site tiers ne peut pas
 * l'envoyer sans requête préalable CORS, que l'API refuse pour toute origine inconnue ;
 * de plus le cookie de session est SameSite=Lax. Aucune dépendance à l'adresse du site
 * (fonctionne sur le domaine final comme sur l'adresse Vercel).
 */
export function csrfGuard(req, res, next) {
  if (SAFE.has(req.method)) return next();
  if (req.get('x-requested-with') !== 'XMLHttpRequest') {
    return res.status(403).json({ error: 'Requête refusée.' });
  }
  next();
}
