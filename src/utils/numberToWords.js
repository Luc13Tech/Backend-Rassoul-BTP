/**
 * Conversion d'un montant entier en toutes lettres (français et anglais),
 * utilisée pour la mention « Arrêtée la présente facture à la somme de … ».
 */

const FR_UNITS = [
  'zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf',
  'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf',
];
const FR_TENS = ['', '', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante'];

function frBelow100(n) {
  if (n < 20) return FR_UNITS[n];
  if (n < 70) {
    const t = Math.floor(n / 10);
    const u = n % 10;
    if (u === 0) return FR_TENS[t];
    if (u === 1) return `${FR_TENS[t]} et un`;
    return `${FR_TENS[t]}-${FR_UNITS[u]}`;
  }
  if (n < 80) {
    // 70–79 : soixante-dix, soixante et onze, soixante-douze…
    const r = n - 60;
    return r === 11 ? 'soixante et onze' : `soixante-${FR_UNITS[r]}`;
  }
  // 80–99
  const r = n - 80;
  if (r === 0) return 'quatre-vingts';
  return `quatre-vingt-${FR_UNITS[r]}`;
}

function frBelow1000(n) {
  const h = Math.floor(n / 100);
  const r = n % 100;
  let out = '';
  if (h === 1) out = 'cent';
  else if (h > 1) out = `${FR_UNITS[h]} cent${r === 0 ? 's' : ''}`;
  if (r > 0) out = out ? `${out} ${frBelow100(r)}` : frBelow100(r);
  return out;
}

export function toFrenchWords(value) {
  let n = Math.floor(Math.abs(Number(value) || 0));
  if (n === 0) return 'zéro';
  const parts = [];
  const scales = [
    [1e9, 'milliard'],
    [1e6, 'million'],
  ];
  for (const [size, word] of scales) {
    const q = Math.floor(n / size);
    if (q > 0) {
      parts.push(`${frBelow1000(q)} ${word}${q > 1 ? 's' : ''}`);
      n %= size;
    }
  }
  const thousands = Math.floor(n / 1000);
  if (thousands > 0) {
    // « mille » est invariable ; « cents » et « vingts » perdent leur « s » devant « mille »
    const t =
      thousands === 1
        ? 'mille'
        : `${frBelow1000(thousands).replace(/cents$/, 'cent').replace(/vingts$/, 'vingt')} mille`;
    parts.push(t);
    n %= 1000;
  }
  if (n > 0) parts.push(frBelow1000(n));
  return parts.join(' ');
}

const EN_UNITS = [
  'zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine',
  'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen',
];
const EN_TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

function enBelow1000(n) {
  const h = Math.floor(n / 100);
  const r = n % 100;
  const out = [];
  if (h) out.push(`${EN_UNITS[h]} hundred`);
  if (r) {
    if (r < 20) out.push(EN_UNITS[r]);
    else out.push(EN_TENS[Math.floor(r / 10)] + (r % 10 ? `-${EN_UNITS[r % 10]}` : ''));
  }
  return out.join(' ');
}

export function toEnglishWords(value) {
  let n = Math.floor(Math.abs(Number(value) || 0));
  if (n === 0) return 'zero';
  const parts = [];
  for (const [size, word] of [[1e9, 'billion'], [1e6, 'million'], [1e3, 'thousand']]) {
    const q = Math.floor(n / size);
    if (q) {
      parts.push(`${enBelow1000(q)} ${word}`);
      n %= size;
    }
  }
  if (n) parts.push(enBelow1000(n));
  return parts.join(' ');
}

export function amountInWords(value, locale = 'fr') {
  if (locale === 'en') return `${toEnglishWords(value)} CFA francs`;
  return `${toFrenchWords(value)} francs CFA`;
}
