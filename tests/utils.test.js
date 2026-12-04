import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toFrenchWords, toEnglishWords, amountInWords } from '../src/utils/numberToWords.js';
import { flattenForSet } from '../src/utils/merge.js';
import { sanitizeRequest } from '../src/middleware/sanitize.js';

test('montants en lettres (français)', () => {
  assert.equal(toFrenchWords(0), 'zéro');
  assert.equal(toFrenchWords(21), 'vingt et un');
  assert.equal(toFrenchWords(71), 'soixante et onze');
  assert.equal(toFrenchWords(80), 'quatre-vingts');
  assert.equal(toFrenchWords(80000), 'quatre-vingt mille');
  assert.equal(toFrenchWords(200), 'deux cents');
  assert.equal(toFrenchWords(200000), 'deux cent mille');
  assert.equal(toFrenchWords(1000), 'mille');
  assert.equal(toFrenchWords(53100), 'cinquante-trois mille cent');
  assert.equal(toFrenchWords(2_000_000), 'deux millions');
  assert.equal(amountInWords(45000), 'quarante-cinq mille francs CFA');
});

test('montants en lettres (anglais)', () => {
  assert.equal(toEnglishWords(45000), 'forty-five thousand');
  assert.equal(amountInWords(1_180_000, 'en'), 'one million one hundred eighty thousand CFA francs');
});

test('aplatissement des paramètres partiels', () => {
  const out = flattenForSet({
    company: { phone: '1', socials: { facebook: 'x' }, logo: { url: '/a.png' } },
    stats: [{ value: 1 }],
    hero: { title: undefined },
  });
  assert.deepEqual(out, {
    'company.phone': '1',
    'company.socials.facebook': 'x',
    'company.logo': { url: '/a.png' },
    stats: [{ value: 1 }],
  });
});

test('nettoyage des opérateurs NoSQL', () => {
  const req = { body: { email: { $ne: '' }, a: { 'b.c': 1, ok: 2 }, __proto__: { x: 1 } }, params: {}, query: { q: { $gt: '' } } };
  sanitizeRequest(req, {}, () => {});
  assert.deepEqual(req.body, { email: {}, a: { ok: 2 } });
  assert.deepEqual(req.query, { q: {} });
});

test('années d’expérience remplacées par {annees}', async () => {
  const { tokenizeYears } = await import('../src/utils/years.js');
  assert.equal(tokenizeYears("Fort de 5 ans d'expertise", 5), "Fort de {annees} ans d'expertise");
  assert.equal(tokenizeYears('with 5 years of experience', 5), 'with {annees} years of experience');
  assert.equal(tokenizeYears('depuis 5 ans, rénovation', 5), 'depuis {annees} ans, rénovation');
  assert.equal(tokenizeYears('1500 ans', 5), '1500 ans');
  assert.equal(tokenizeYears('25 ans', 5), '25 ans');
});
