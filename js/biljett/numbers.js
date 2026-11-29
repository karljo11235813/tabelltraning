// Exakta tal för biljetten: bråk { num, den } med heltal och den > 0, aldrig flyttal, så att 0,7 · 1,2 är exakt
// 0,84. Talen i frågorna är små, så vanliga heltal räcker. Här finns också hur ett tal skrivs (text och KaTeX) och
// hur elevens svar läses.

import { gcd } from '../representationer/rational.js';

export function q(num, den = 1) {
  if (den === 0) throw new RangeError('Nämnaren är 0');
  if (den < 0) [num, den] = [-num, -den];
  const g = gcd(num, den) || 1;
  return { num: num / g, den: den / g };
}

export const add = (a, b) => q(a.num * b.den + b.num * a.den, a.den * b.den);
export const sub = (a, b) => q(a.num * b.den - b.num * a.den, a.den * b.den);
export const mul = (a, b) => q(a.num * b.num, a.den * b.den);
export const div = (a, b) => q(a.num * b.den, a.den * b.num);
export const eq = (a, b) => a.num * b.den === b.num * a.den;
export const isInt = (a) => a.den === 1;
export const sign = (a) => Math.sign(a.num);
export const neg = (a) => q(-a.num, a.den);
export const absq = (a) => q(Math.abs(a.num), a.den);
export const lt = (a, b) => a.num * b.den < b.num * a.den;

// Ett decimaltal som text ("0,075", "-2,5") som exakt tal.
export function dec(text) {
  const m = /^(-?)(\d+)(?:,(\d+))?$/.exec(text);
  if (!m) throw new RangeError(`Inget decimaltal: ${text}`);
  const decimals = m[3] ?? '';
  const den = 10 ** decimals.length;
  const value = Number(m[2]) * den + Number(decimals || '0');
  return q(m[1] ? -value : value, den);
}

// Antal decimaler, eller null när talet inte går att skriva som ett ändligt decimaltal.
export function decimals(a) {
  let { den } = a;
  let twos = 0;
  let fives = 0;
  while (den % 2 === 0) { den /= 2; twos++; }
  while (den % 5 === 0) { den /= 5; fives++; }
  return den === 1 ? Math.max(twos, fives) : null;
}

// Siffrorna, heltalsdelen och decimalerna, för ett ändligt decimaltal.
function parts(a) {
  const d = decimals(a);
  if (d === null) throw new RangeError(`Inget ändligt decimaltal: ${a.num}/${a.den}`);
  const scaled = Math.abs(a.num) * (10 ** d / a.den);
  const digits = String(Math.round(scaled)).padStart(d + 1, '0');
  return { negative: a.num < 0, whole: digits.slice(0, digits.length - d), fraction: digits.slice(digits.length - d) };
}

const group = (whole, sep) => (whole.length > 3 ? whole.replace(/\B(?=(\d{3})+(?!\d))/g, sep) : whole);

// Som text i en mening: decimalkomma, typografiskt minus och hårt mellanslag i tusental (1 200).
export function fmt(a, { plus = false } = {}) {
  const { negative, whole, fraction } = parts(a);
  const body = group(whole, ' ') + (fraction ? `,${fraction}` : '');
  return negative ? `−${body}` : plus && a.num > 0 ? `+${body}` : body;
}

// Som KaTeX: {,} för decimalkommat och \, i tusental.
export function tex(a, { plus = false } = {}) {
  const { negative, whole, fraction } = parts(a);
  const body = group(whole, '\\,') + (fraction ? `{,}${fraction}` : '');
  return negative ? `-${body}` : plus && a.num > 0 ? `+${body}` : body;
}

// Ett negativt tal i parentes när det står efter ett räknetecken: 3 · (−2).
export const texPar = (a) => (a.num < 0 ? `(${tex(a)})` : tex(a));

// Elevens svar som exakt tal, eller null när det inte är ett tal. Mellanslag (också hårda och tunna) räknas bort,
// liksom ett procenttecken eller en enhet efter talet ("25 %", "840 kr"). Komma och punkt är decimaltecken, och
// minus får skrivas med vilket streck som helst. Ett plustecken först är tillåtet (+150 för en ökning).
export function parseAnswer(raw) {
  let s = String(raw ?? '').replace(/[\s   ]+/g, '');
  s = s.replace(/(%|procentenheter|procentenhet|procent|[a-zåäö]+)$/i, '');
  s = s.replace(/^[−–—]/, '-');
  const m = /^([+-]?)(\d*)(?:[.,](\d+))?$/.exec(s);
  if (!m || (m[2] === '' && m[3] === undefined)) return null;
  const fraction = m[3] ?? '';
  if (m[2].length > 9 || fraction.length > 8) return null;
  const den = 10 ** fraction.length;
  const value = Number(m[2] || '0') * den + Number(fraction || '0');
  return q(m[1] === '-' ? -value : value, den);
}
