const isPlain = (v) => v && typeof v === 'object' && !Array.isArray(v) && !(v instanceof Date);

/**
 * Aplatit un objet partiel en chemins (« company.socials.facebook ») pour une mise à jour
 * ciblée avec doc.set(). Les tableaux et les médias (objets contenant « url ») sont
 * remplacés en bloc ; les valeurs undefined sont ignorées.
 */
export function flattenForSet(obj, prefix = '', out = {}) {
  for (const [key, value] of Object.entries(obj || {})) {
    if (value === undefined) continue;
    const path = prefix ? `${prefix}.${key}` : key;
    if (isPlain(value) && !('url' in value)) flattenForSet(value, path, out);
    else out[path] = value;
  }
  return out;
}

/** Retire les clés undefined (premier niveau) */
export const compact = (obj) => Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined));
