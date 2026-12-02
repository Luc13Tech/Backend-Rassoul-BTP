/**
 * Supprime récursivement les clés dangereuses ($opérateurs, notation pointée, __proto__)
 * du corps, des paramètres et de la requête — protection contre l'injection NoSQL
 * et la pollution de prototype.
 */
const FORBIDDEN = new Set(['__proto__', 'constructor', 'prototype']);

function clean(value, depth = 0) {
  if (depth > 20) return undefined;
  if (Array.isArray(value)) return value.map((v) => clean(v, depth + 1));
  if (value && typeof value === 'object' && !(value instanceof Date)) {
    const out = {};
    for (const [key, v] of Object.entries(value)) {
      if (key.startsWith('$') || key.includes('.') || FORBIDDEN.has(key)) continue;
      out[key] = clean(v, depth + 1);
    }
    return out;
  }
  return value;
}

export function sanitizeRequest(req, _res, next) {
  if (req.body && typeof req.body === 'object') req.body = clean(req.body);
  if (req.params) req.params = clean(req.params);
  if (req.query) {
    const q = clean(req.query);
    // Express 4 : req.query est réassignable
    Object.defineProperty(req, 'query', { value: q, writable: true, configurable: true, enumerable: true });
  }
  next();
}
