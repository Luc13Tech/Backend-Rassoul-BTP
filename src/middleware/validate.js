/** Valide req.body avec un schéma zod et remplace le corps par la version nettoyée */
export const validateBody = (schema) => (req, _res, next) => {
  try {
    req.body = schema.parse(req.body ?? {});
    next();
  } catch (err) {
    next(err);
  }
};
