import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { Admin } from '../models/index.js';
import { AppError } from '../utils/http.js';

export const COOKIE_NAME = 'rbtp_admin';

function cookieOptions() {
  return {
    httpOnly: true,
    secure: env.isProd || env.cookieSameSite === 'none',
    sameSite: env.cookieSameSite,
    path: '/',
  };
}

function ttlMs() {
  const m = /^(\d+)([smhd])$/.exec(env.jwtExpiresIn);
  if (!m) return 8 * 3600 * 1000;
  const mult = { s: 1e3, m: 6e4, h: 36e5, d: 864e5 }[m[2]];
  return Number(m[1]) * mult;
}

export function issueSession(res, admin) {
  const token = jwt.sign({ sub: String(admin._id), role: admin.role, tv: admin.tokenVersion }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
    issuer: 'rassoul-btp-api',
  });
  res.cookie(COOKIE_NAME, token, { ...cookieOptions(), maxAge: ttlMs() });
  // Le jeton est aussi renvoyé au navigateur : l'administration l'envoie dans l'en-tête
  // Authorization si le cookie n'est pas transmis (relais, navigateur strict…)
  return token;
}

export function clearSession(res) {
  res.clearCookie(COOKIE_NAME, cookieOptions());
}

/** Vérifie la session ; refuse les comptes désactivés ou les jetons révoqués */
export async function requireAuth(req, _res, next) {
  try {
    const header = req.get('authorization') || '';
    const bearer = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
    const token = bearer || req.cookies?.[COOKIE_NAME];
    if (!token) throw new AppError(401, 'Authentification requise.');
    let payload;
    try {
      payload = jwt.verify(token, env.jwtSecret, { issuer: 'rassoul-btp-api' });
    } catch {
      throw new AppError(401, 'Session expirée. Veuillez vous reconnecter.');
    }
    const admin = await Admin.findById(payload.sub);
    if (!admin || !admin.active || admin.tokenVersion !== payload.tv) {
      throw new AppError(401, 'Session invalide. Veuillez vous reconnecter.');
    }
    req.admin = admin;
    next();
  } catch (err) {
    next(err);
  }
}

/** Bloque l'accès tant que le mot de passe provisoire n'a pas été changé */
export function requirePasswordChanged(req, _res, next) {
  if (req.admin?.mustChangePassword) {
    return next(new AppError(403, 'Vous devez d’abord changer votre mot de passe provisoire.'));
  }
  next();
}

export const requireRole =
  (...roles) =>
  (req, _res, next) => {
    if (!req.admin || !roles.includes(req.admin.role)) {
      return next(new AppError(403, 'Action réservée au super-administrateur.'));
    }
    next();
  };
