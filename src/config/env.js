import 'dotenv/config';

const list = (value) =>
  (value || '')
    .split(',')
    .map((v) => v.trim().replace(/\/$/, ''))
    .filter(Boolean);

const isProd = process.env.NODE_ENV === 'production';

export const env = {
  isProd,
  port: Number(process.env.PORT) || 10000,
  mongoUri: process.env.MONGODB_URI || '',
  jwtSecret: process.env.JWT_SECRET || '',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '8h',
  cookieSameSite: ['lax', 'strict', 'none'].includes(process.env.COOKIE_SAMESITE)
    ? process.env.COOKIE_SAMESITE
    : 'lax',
  clientUrl: (process.env.CLIENT_URL || 'https://rassoul-btp-services.com').replace(/\/$/, ''),
  corsOrigins: list(process.env.CORS_ORIGINS),
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: process.env.CLOUDINARY_API_KEY || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET || '',
    folder: process.env.CLOUDINARY_FOLDER || 'rassoul-btp',
  },
  superAdmin: {
    email: (process.env.SUPERADMIN_EMAIL || '').trim().toLowerCase(),
    name: process.env.SUPERADMIN_NAME || 'Super administrateur',
    password: process.env.SUPERADMIN_PASSWORD || '',
  },
  seedOnStart: process.env.SEED_ON_START !== 'false',
  // Nombre de proxys devant l'API : Vercel (relais /api) + Render = 2
  trustProxy: Number.isInteger(Number(process.env.TRUST_PROXY)) ? Number(process.env.TRUST_PROXY) : 2,
};

/** Origines autorisées : variables + domaine client + dev local */
export const allowedOrigins = Array.from(
  new Set([
    env.clientUrl,
    ...env.corsOrigins,
    ...(isProd ? [] : ['http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:4173']),
  ])
);

export function assertEnv() {
  const missing = [];
  if (!env.mongoUri) missing.push('MONGODB_URI');
  if (!env.jwtSecret) missing.push('JWT_SECRET');
  if (missing.length) {
    throw new Error(`Variables d'environnement manquantes : ${missing.join(', ')}`);
  }
  if (env.jwtSecret.length < 32) {
    throw new Error('JWT_SECRET doit contenir au moins 32 caractères.');
  }
}
