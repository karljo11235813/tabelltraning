// Polynom med heltalskoefficienter för generatorerna i biljetten Algebra. Ett polynom är en Map från monom till
// koefficient, utan nollor. Ett monom är bokstäverna i bokstavsordning med exponenten efter ^ när den är över 1:
// '' (konstanten), 'x', 'x^2', 'xy', 'x^2y'. Testerna räknar aldrig med den här filen: de kontrollerar varje facit med
// Diamants algebra.js.

// 'x^2y' → { x: 2, y: 1 }
function powersOf(mono) {
  const out = {};
  for (const [, letter, exp] of mono.matchAll(/([a-z])(?:\^(\d+))?/g)) out[letter] = (out[letter] ?? 0) + Number(exp ?? 1);
  return out;
}

function monoOf(powers) {
  return Object.keys(powers).sort().filter((l) => powers[l] > 0).map((l) => (powers[l] > 1 ? `${l}^${powers[l]}` : l)).join('');
}

const degreeOf = (mono) => Object.values(powersOf(mono)).reduce((s, e) => s + e, 0);

function put(map, mono, coef) {
  const c = (map.get(mono) ?? 0) + coef;
  if (c === 0) map.delete(mono);
  else map.set(mono, c);
}

export function P(...terms) {
  const map = new Map();
  for (const [coef, mono] of terms) put(map, monoOf(powersOf(mono)), coef);
  return map;
}

export function scaleP(p, k) {
  const map = new Map();
  for (const [mono, c] of p) put(map, mono, c * k);
  return map;
}

export function addP(p, r) {
  const map = new Map(p);
  for (const [mono, c] of r) put(map, mono, c);
  return map;
}

export const subP = (p, r) => addP(p, scaleP(r, -1));

export function mulP(p, r) {
  const map = new Map();
  for (const [m1, c1] of p) {
    for (const [m2, c2] of r) {
      const a = powersOf(m1);
      const b = powersOf(m2);
      for (const [l, e] of Object.entries(b)) a[l] = (a[l] ?? 0) + e;
      put(map, monoOf(a), c1 * c2);
    }
  }
  return map;
}

// Högre grad först, sedan monomen i bokstavsordning.
function sorted(p) {
  return [...p].sort(([a], [b]) => degreeOf(b) - degreeOf(a) || (a < b ? -1 : a > b ? 1 : 0));
}

const texMono = (mono) => mono.replace(/\^(\d+)/g, '^{$1}');
const SUP = { 2: '²', 3: '³' };
const plainMono = (mono) => mono.replace(/\^(\d+)/g, (_, e) => SUP[e] ?? `^${e}`);

// Koefficienten och monomet: 1 och −1 skrivs inte framför en bokstav.
const body = (coef, mono, write) => {
  const a = Math.abs(coef);
  if (mono === '') return String(a);
  return `${a === 1 ? '' : a}${write(mono)}`;
};

export function termTex(coef, mono, { first = false } = {}) {
  const b = body(coef, mono, texMono);
  if (first) return coef < 0 ? `-${b}` : b;
  return `${coef < 0 ? '-' : '+'} ${b}`;
}

export function termAscii(coef, mono, { first = false } = {}) {
  const b = body(coef, mono, (m) => m);
  if (first) return coef < 0 ? `-${b}` : b;
  return `${coef < 0 ? '-' : '+'}${b}`;
}

export function polyAscii(p) {
  const terms = sorted(p);
  if (terms.length === 0) return '0';
  return terms.map(([mono, c], i) => termAscii(c, mono, { first: i === 0 })).join('');
}

export function polyTex(p) {
  const terms = sorted(p);
  if (terms.length === 0) return '0';
  return terms.map(([mono, c], i) => termTex(c, mono, { first: i === 0 })).join(' ');
}

// En term som vanlig text för pilarna, med − och ²: '3', '− 4x', '−x²'.
export function plainTerm(coef, mono, { first = false } = {}) {
  const b = body(coef, mono, plainMono);
  if (first) return coef < 0 ? `−${b}` : b;
  return `${coef < 0 ? '−' : '+'} ${b}`;
}

// Termerna sorterade som vanlig text: ['x', '− 3'].
export const plainTerms = (p) => sorted(p).map(([mono, c], i) => plainTerm(c, mono, { first: i === 0 }));
