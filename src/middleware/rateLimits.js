import rateLimit from 'express-rate-limit';

const base = {
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Trop de requêtes. Veuillez réessayer plus tard.' },
};

/** Limite globale de l'API */
export const apiLimiter = rateLimit({ ...base, windowMs: 15 * 60 * 1000, limit: 600 });

/** Connexion administrateur */
export const loginLimiter = rateLimit({
  ...base,
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  message: { error: 'Trop de tentatives de connexion. Réessayez dans 15 minutes.' },
});

/** Formulaires publics (contact, devis, inscription) */
export const formLimiter = rateLimit({ ...base, windowMs: 60 * 60 * 1000, limit: 15 });

/** Génération de factures publique */
export const invoiceLimiter = rateLimit({ ...base, windowMs: 60 * 60 * 1000, limit: 40 });
