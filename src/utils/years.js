/** Remplace le nombre d'années d'expérience écrit en dur par le jeton {annees} */
// « 5 ans », « 5 années », « 5 years » → « {annees} ans »… (uniquement le nombre seul)
const YEARS_RX = /(^|[^\d])(\d{1,3})(\s+(?:ans|années|years))/g;

export function tokenizeYears(text, years) {
  if (typeof text !== 'string' || !text) return text;
  return text.replace(YEARS_RX, (m, before, n, after) => (Number(n) === years ? `${before}{annees}${after}` : m));
}
