// Kategori 8–11 i biljetten Tal och räkning: talmängder, potenser, negativa exponenter och grundpotensform.

import { pick, randInt, shuffle } from '../../representationer/random.js';
import { decimals, div, eq, isInt, mul, q, tex } from '../numbers.js';
import { D, numberProblem, plain, pow10, powerProblem, sciProblem, sciTex } from './common.js';

const f = (a, b) => `\\dfrac{${a}}{${b}}`;
const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '-': '⁻' };
const sup = (text) => text.replace(/\^\(?(-?\d+)\)?/g, (_, e) => [...e].map((c) => SUP[c]).join(''));

// ---------------------------------------------------------------- 8 Talmängder

const SETS = [
  { id: 'N', text: 'Naturliga tal' },
  { id: 'Z', text: 'Heltal' },
  { id: 'Q', text: 'Rationella tal' },
  { id: 'I', text: 'Irrationella tal' },
  { id: 'R', text: 'Reella tal' },
];
const setNames = (ids) => SETS.filter((s) => ids.includes(s.id)).map((s) => s.text.toLowerCase());
const listText = (items) => (items.length === 1 ? items[0] : `${items.slice(0, -1).join(', ')} och ${items[items.length - 1]}`);

const WHY = {
  NZQR: (v) => `${v} är ett naturligt tal (0, 1, 2, 3, …). Alla naturliga tal är heltal, alla heltal är rationella och alla rationella tal är reella.`,
  ZQR: (v) => `${v} är ett negativt heltal, så det är inget naturligt tal. Alla heltal är rationella (de kan skrivas som ett bråk med nämnaren 1) och reella.`,
  QR: (v) => `${v} kan skrivas som ett bråk men är inget heltal. Det är rationellt och reellt.`,
  IR: (v) => `${v} kan inte skrivas som ett bråk: decimalerna tar aldrig slut och upprepas inte. Det är irrationellt, och alla tal på tallinjen är reella.`,
};

// Talet som TeX, uttrycket för parseExpr, mängderna och en rad om värdet (eller null).
function numberForSets(rng, variant) {
  const nonSquare = (lo, hi) => {
    let k;
    do k = randInt(rng, lo, hi); while (Number.isInteger(Math.sqrt(k)));
    return k;
  };
  // Variant 0: ett heltal (NZQR eller ZQR), 1: ett decimaltal eller bråk (QR), 2: en rot ur ett tal som inte är ett
  // kvadrattal (IR). De tre frågorna i en biljett får alltså tre olika svar.
  if (variant === 0) {
    if (rng() < 0.5) { const n = randInt(rng, 0, 99); return { t: `${n}`, expr: `${n}`, sets: 'NZQR', shown: `${n}` }; }
    const n = randInt(rng, 1, 99);
    return { t: `-${n}`, expr: `-${n}`, sets: 'ZQR', shown: `\\(-${n}\\)` };
  }
  if (variant === 1) {
    if (rng() < 0.5) {
      let x;
      do x = randInt(rng, 1, 99); while (x % 10 === 0);
      const X = q(rng() < 0.3 ? -x : x, 10);
      return { t: tex(X), expr: plain(X), sets: 'QR', shown: `\\(${tex(X)}\\)` };
    }
    const b = randInt(rng, 2, 9);
    let a;
    do a = randInt(rng, 1, 3 * b); while (a % b === 0);
    const neg = rng() < 0.3 ? '-' : '';
    return { t: `${neg}${f(a, b)}`, expr: `${neg}${a}/${b}`, sets: 'QR', shown: `\\(${neg}${f(a, b)}\\)` };
  }
  if (rng() < 0.7) { const k = nonSquare(2, 99); return { t: `\\sqrt{${k}}`, expr: `√${k}`, sets: 'IR', shown: `\\(\\sqrt{${k}}\\)`, note: `${k} är inget kvadrattal.` }; }
  const k = nonSquare(2, 50);
  return { t: f(`\\sqrt{${k}}`, 2), expr: `√${k}/2`, sets: 'IR', shown: `\\(${f(`\\sqrt{${k}}`, 2)}\\)`, note: `${k} är inget kvadrattal, och ett irrationellt tal delat med 2 är irrationellt.` };
}

function setsMistakes(sets, t) {
  const out = [];
  const add = (choices, text) => { if (choices && choices !== sets && !out.some((m) => m.choices === choices)) out.push({ choices, text }); };
  if (sets.length > 1) add(sets.replace('R', ''), 'Alla tal på tallinjen är reella tal, också det här.');
  if (sets.includes('Z')) add(sets.replace('Q', ''), 'Alla heltal är rationella tal: de kan skrivas som ett bråk med nämnaren 1.');
  if (sets === 'ZQR') add('NZQR', 'Negativa tal är inte naturliga tal. De naturliga talen är 0, 1, 2, 3, …');
  if (sets === 'IR') add('QR', `\\(${t}\\) kan inte skrivas som ett bråk, så det är inte rationellt utan irrationellt.`);
  if (sets === 'NZQR' && t.includes('sqrt')) add('IR', `Räkna ut talet först: \\(${t}\\) är ett heltal, inte irrationellt.`);
  return out;
}

export const talmangder = {
  id: 'talmangder',
  name: 'Talmängder',
  generate(rng, variant) {
    const { t, expr, sets, shown, note } = numberForSets(rng, variant);
    const names = setNames(sets);
    return {
      kind: 'choices',
      answerValue: sets,
      options: SETS,
      prompt: `Vilka talmängder hör talet \\(${t}\\) till? Markera alla som stämmer.`,
      data: { expr },
      answer: listText(names),
      solution: [...(shown.includes('=') ? [shown] : []), ...(note ? [note] : []), WHY[sets](shown.includes('=') ? `\\(${t}\\)` : shown)],
      mistakes: setsMistakes(sets, t),
    };
  },
};

// ---------------------------------------------------------------- 9 Potenser

const TARGETS = [
  {
    base: 2, exp: 6, value: 64,
    right: [['64', '64'], ['4^3', '4^3'], ['8·8', '8 \\cdot 8'], ['8^2', '8^2'], ['2·32', '2 \\cdot 32'], ['2^3·2^3', '2^3 \\cdot 2^3']],
    wrong: [['6^2', '6^2', 'Det är \\(6^2 = 6 \\cdot 6 = 36\\): basen och exponenten har bytt plats.'], ['12', '12', '12 är \\(2 \\cdot 6\\). \\(2^6\\) betyder sex tvåor gånger varandra.'], ['2,6', '2{,}6', '2,6 är bara basen och exponenten bredvid varandra.'], ['2000000', '2\\,000\\,000', 'Det är 2 med sex nollor, alltså \\(2 \\cdot 10^6\\).'], ['8', '8', '8 är \\(2 + 6\\).']],
  },
  {
    base: 2, exp: 5, value: 32,
    right: [['32', '32'], ['4·8', '4 \\cdot 8'], ['2^4·2', '2^4 \\cdot 2'], ['64/2', '64/2'], ['2·16', '2 \\cdot 16']],
    wrong: [['10', '10', '10 är \\(2 \\cdot 5\\). \\(2^5\\) betyder fem tvåor gånger varandra.'], ['2,5', '2{,}5', '2,5 är bara basen och exponenten bredvid varandra.'], ['200000', '200\\,000', 'Det är 2 med fem nollor, alltså \\(2 \\cdot 10^5\\).'], ['5^2', '5^2', 'Det är \\(5^2 = 25\\): basen och exponenten har bytt plats.'], ['7', '7', '7 är \\(2 + 5\\).']],
  },
  {
    base: 3, exp: 4, value: 81,
    right: [['81', '81'], ['9^2', '9^2'], ['27·3', '27 \\cdot 3'], ['9·9', '9 \\cdot 9'], ['3^2·3^2', '3^2 \\cdot 3^2']],
    wrong: [['12', '12', '12 är \\(3 \\cdot 4\\). \\(3^4\\) betyder fyra treor gånger varandra.'], ['3,4', '3{,}4', '3,4 är bara basen och exponenten bredvid varandra.'], ['30000', '30\\,000', 'Det är 3 med fyra nollor, alltså \\(3 \\cdot 10^4\\).'], ['4^3', '4^3', 'Det är \\(4^3 = 64\\): basen och exponenten har bytt plats.'], ['7', '7', '7 är \\(3 + 4\\).']],
  },
];

function equalToPower(rng) {
  const target = pick(rng, TARGETS);
  const rightCount = randInt(rng, 2, 3);
  const right = shuffle(target.right, rng).slice(0, rightCount).map(([expr, t]) => ({ expr, tex: t, ok: true }));
  const wrong = shuffle(target.wrong, rng).slice(0, 6 - rightCount).map(([expr, t, why]) => ({ expr, tex: t, ok: false, why }));
  const options = shuffle([...right, ...wrong], rng).map((o, i) => ({ id: 'ABCDEF'[i], text: sup(o.expr).replace(/·/g, ' · '), tex: o.tex, expr: o.expr, ok: o.ok, why: o.why }));
  const ids = options.filter((o) => o.ok).map((o) => o.id).join('');
  const { base, exp, value } = target;
  const sort = (s) => [...s].sort().join('');
  return {
    kind: 'choices',
    answerValue: ids,
    options: options.map(({ id, text, tex: t, expr }) => ({ id, text, tex: t, expr })),
    prompt: `Vilka av talen är lika med \\(${base}^{${exp}}\\)? Markera alla som stämmer.`,
    data: { expr: `${base}^${exp}` },
    answer: listText(options.filter((o) => o.ok).map((o) => `${o.id} \\(${o.tex}\\)`)),
    solution: [
      `\\(${base}^{${exp}} = ${Array(exp).fill(base).join(' \\cdot ')} = ${value}\\)`,
      ...options.filter((o) => o.ok).map((o) => `${o.id}: \\(${o.tex} = ${value}\\)`),
    ],
    mistakes: options.filter((o) => !o.ok).map((o) => ({ choices: sort(ids + o.id), text: `${o.id}: ${o.why}` })),
  };
}

function negativeBase(rng) {
  if (rng() < 0.15) {
    const a = randInt(rng, 2, 9);
    return numberProblem({
      prompt: `Beräkna \\(-${a}^2\\).`,
      value: q(-a * a),
      data: { expr: `-${a}^2` },
      solution: [`Potensen gäller bara ${a}, inte minustecknet: \\(-${a}^2 = -(${a} \\cdot ${a}) = -${a * a}\\).`, `Med parentes blir det annorlunda: \\((-${a})^2 = ${a * a}\\).`],
      mistakes: [{ value: q(a * a), text: `Minustecknet står utanför potensen. Bara ${a} kvadreras: \\(-${a}^2 = -${a * a}\\).` }],
    });
  }
  let a, n;
  do { a = randInt(rng, 2, 5); n = randInt(rng, 2, 4); } while (a ** n > 125);
  const v = (-a) ** n;
  const rule = n % 2 === 0 ? 'Ett jämnt antal minustecken tar ut varandra, så svaret är positivt.' : 'Ett udda antal minustecken ger ett minus över, så svaret är negativt.';
  return numberProblem({
    prompt: `Beräkna \\((-${a})^{${n}}\\).`,
    value: q(v),
    data: { expr: `(-${a})^${n}` },
    solution: [`\\((-${a})^{${n}} = ${Array(n).fill(`(-${a})`).join(' \\cdot ')} = ${v}\\)`, rule],
    mistakes: [{ value: q(-v), text: `Fel tecken. ${rule}` }],
  });
}

function powerRules(rng) {
  const shape = pick(rng, ['mul', 'div', 'pow', 'hundred']);
  const ask = (texE, base) => `Skriv \\(${texE}\\) som en potens med basen ${base}.`;
  if (shape === 'mul' || shape === 'div') {
    const a = randInt(rng, 2, 7);
    let m, n;
    do { m = randInt(rng, 2, 7); n = randInt(rng, 2, 6); } while (shape === 'div' && m <= n);
    if (shape === 'mul') {
      return powerProblem({
        prompt: ask(`${a}^{${m}} \\cdot ${a}^{${n}}`, a), base: a, exponent: m + n,
        data: { expr: `${a}^${m}·${a}^${n}` },
        solution: [`Vid multiplikation med samma bas adderas exponenterna: \\(${a}^{${m}} \\cdot ${a}^{${n}} = ${a}^{${m} + ${n}} = ${a}^{${m + n}}\\).`],
        mistakes: [{ value: q(m * n), text: `Exponenterna ska adderas, inte multipliceras: ${m} faktorer ${a} och ${n} faktorer ${a} är ${m + n} faktorer.` }],
      });
    }
    return powerProblem({
      prompt: ask(f(`${a}^{${m}}`, `${a}^{${n}}`), a), base: a, exponent: m - n,
      data: { expr: `${a}^${m}/${a}^${n}` },
      solution: [`Vid division med samma bas subtraheras exponenterna: \\(${f(`${a}^{${m}}`, `${a}^{${n}}`)} = ${a}^{${m} - ${n}} = ${a}^{${m - n}}\\).`],
      mistakes: m % n === 0 ? [{ value: q(m / n), text: 'Vid division med samma bas subtraheras exponenterna, de delas inte.' }] : [],
    });
  }
  if (shape === 'pow') {
    const a = randInt(rng, 2, 7);
    const m = randInt(rng, 2, 4);
    const n = randInt(rng, 2, 3);
    return powerProblem({
      prompt: ask(`(${a}^{${m}})^{${n}}`, a), base: a, exponent: m * n,
      data: { expr: `(${a}^${m})^${n}` },
      solution: [`En potens av en potens: exponenterna multipliceras. \\((${a}^{${m}})^{${n}} = ${a}^{${m} \\cdot ${n}} = ${a}^{${m * n}}\\)`],
      mistakes: [{ value: q(m + n), text: `Det är ${n} faktorer \\(${a}^{${m}}\\), alltså ${n} · ${m} faktorer ${a}. Exponenterna multipliceras.` }],
    });
  }
  const [big, base, k] = [100, 10, randInt(rng, 2, 6)];
  return powerProblem({
    prompt: ask(`${big}^{${k}}`, base), base, exponent: 2 * k,
    data: { expr: `${big}^${k}` },
    solution: [`\\(${big} = ${base}^2\\), så \\(${big}^{${k}} = (${base}^2)^{${k}} = ${base}^{2 \\cdot ${k}} = ${base}^{${2 * k}}\\).`],
    mistakes: [{ value: q(k), text: `\\(${big}\\) är inte \\(${base}\\) utan \\(${base}^2\\), så exponenten blir dubbelt så stor.` }],
  });
}

export const potenser = {
  id: 'potenser',
  name: 'Potenser',
  generate(rng, variant) {
    if (variant === 0) return negativeBase(rng);
    if (variant === 1) return powerRules(rng);
    return equalToPower(rng);
  },
};

// ---------------------------------------------------------------- 10 Negativa exponenter

// Baserna och exponenterna där decimalformen har högst tre decimaler och går att räkna i huvudet: 1/2, 1/4, 1/5, 1/8,
// 1/25 och 1/125.
const BOTH_FORMS = [[2, 1], [2, 2], [2, 3], [4, 1], [5, 1], [5, 2], [5, 3]];
const TENTHS = ['', 'tiondelar', 'hundradelar', 'tusendelar'];

// a^{-n} i bråkform och i decimalform: 2^{-3} = 1/8 = 0,125.
function negativePower(rng) {
  const [a, n] = pick(rng, BOTH_FORMS);
  const p = a ** n;
  const value = q(1, p);
  const k = decimals(value);
  const ten = 10 ** k;
  const lead = `${a}^{-${n}}`;
  // Nämnaren skriven efter kommat: 1/8 blir 0,8 och 1/25 blir 0,25.
  const misread = q(p, 10 ** String(p).length);
  return {
    kind: 'fraction-decimal',
    answerValue: value,
    lead,
    prompt: `Skriv \\(${lead}\\) i bråkform och i decimalform.`,
    data: { expr: `${a}^(-${n})` },
    answer: `\\(${lead} = ${f(1, p)} = ${tex(value)}\\)`,
    solution: [
      `En negativ exponent betyder att man delar: \\(${lead} = ${f(1, `${a}^{${n}}`)} = ${f(1, p)}\\).`,
      `Förläng till ${TENTHS[k]}: \\(${f(1, p)} = ${f(ten / p, ten)} = ${tex(value)}\\).`,
    ],
    mistakes: [
      { value: misread, text: `\\(${tex(misread)}\\) är ${p} ${TENTHS[String(p).length]}, inte \\(${f(1, p)}\\). Förläng till ${TENTHS[k]}: \\(${f(1, p)} = ${f(ten / p, ten)} = ${tex(value)}\\).` },
      { value: q(-p), text: 'Exponenten är negativ, inte talet. En negativ exponent gör talet till ett bråk, inte till ett negativt tal.' },
      { value: q(-a * n), text: `Du multiplicerade basen med exponenten. En negativ exponent betyder att man delar: \\(${lead} = ${f(1, `${a}^{${n}}`)}\\).` },
      { value: mul(q(a), pow10(-n)), text: `Det är \\(${a} \\cdot 10^{-${n}}\\). Men \\(${lead}\\) är 1 delat med \\(${a}^{${n}}\\).` },
    // Vid exponenten −1 är några fel samma tal (−5, 0,5); den första texten står kvar.
    ].filter((m, i, all) => !eq(m.value, value) && all.findIndex((x) => eq(x.value, m.value)) === i),
  };
}

function tenToNegative(rng) {
  const d = rng() < 0.5 ? 1 : randInt(rng, 2, 9);
  const n = randInt(rng, 1, d === 1 ? 4 : 3);
  const value = mul(q(d), pow10(-n));
  const texE = d === 1 ? `10^{-${n}}` : `${d} \\cdot 10^{-${n}}`;
  return numberProblem({
    prompt: `Skriv \\(${texE}\\) som ett decimaltal.`,
    value,
    data: { expr: d === 1 ? `10^(-${n})` : `${d}·10^(-${n})` },
    solution: [
      `\\(10^{-${n}} = ${f(1, tex(pow10(n)))} = ${tex(pow10(-n))}\\)`,
      ...(d === 1 ? [] : [`\\(${d} \\cdot ${tex(pow10(-n))} = ${tex(value)}\\): kommat flyttas ${n} steg åt vänster.`]),
    ],
    mistakes: [
      { value: mul(value, q(10)), text: `En nolla för lite: \\(10^{-${n}}\\) har ${n === 1 ? 'en decimal' : `${n} decimaler`}.` },
      { value: div(value, q(10)), text: `En nolla för mycket: \\(10^{-${n}}\\) har ${n === 1 ? 'en decimal' : `${n} decimaler`}.` },
    ],
  });
}

function asNegativePower(rng) {
  if (rng() < 0.6) {
    let a, n;
    do { a = randInt(rng, 2, 5); n = randInt(rng, 1, 4); } while (a ** n > 125);
    const p = a ** n;
    return powerProblem({
      prompt: `Skriv \\(${f(1, p)}\\) som en potens med basen ${a}.`, base: a, exponent: -n,
      data: { expr: `1/${p}` },
      solution: [`\\(${p} = ${a}^{${n}}\\), och 1 delat med en potens har en negativ exponent: \\(${f(1, `${a}^{${n}}`)} = ${a}^{-${n}}\\).`],
      mistakes: [{ value: q(n), text: `\\(${a}^{${n}} = ${p}\\), inte \\(${f(1, p)}\\). Ett bråk med 1 i täljaren har en negativ exponent.` }],
    });
  }
  const n = randInt(rng, 1, 5);
  const v = pow10(-n);
  return powerProblem({
    prompt: `Skriv \\(${tex(v)}\\) som en potens med basen 10.`, base: 10, exponent: -n,
    data: { expr: plain(v) },
    solution: [`\\(${tex(v)} = ${f(1, tex(pow10(n)))} = ${f(1, `10^{${n}}`)} = 10^{-${n}}\\)`],
    mistakes: [{ value: q(n), text: `\\(10^{${n}} = ${tex(pow10(n))}\\). Ett tal mindre än 1 har en negativ exponent.` }],
  });
}

export const negativExponent = {
  id: 'negativ-exponent',
  name: 'Negativa exponenter',
  generate(rng, variant) {
    if (variant === 0) return tenToNegative(rng);
    if (variant === 1) return negativePower(rng);
    return asNegativePower(rng);
  },
};

// ---------------------------------------------------------------- 11 Grundpotensform

// En mantissa med 1–2 värdesiffror, 1 ≤ m < 10.
function mantissa(rng) {
  if (rng() < 0.45) return q(randInt(rng, 2, 9));
  let x;
  do x = randInt(rng, 11, 99); while (x % 10 === 0);
  return q(x, 10);
}

function writeSci(rng) {
  const m = mantissa(rng);
  if (rng() < 0.6) {
    const e = randInt(rng, 3, 8);
    const N = mul(m, pow10(e));
    const zeros = e - decimals(m);
    return sciProblem({
      prompt: `Skriv \\(${tex(N)}\\) i grundpotensform.`, m, e,
      data: { expr: plain(N) },
      solution: [`Flytta kommat så att talet hamnar mellan 1 och 10: \\(${tex(m)}\\).`, `Kommat flyttades ${e} steg åt vänster, så exponenten är ${e}: \\(${tex(N)} = ${sciTex(m, e)}\\).`],
      mistakes: zeros !== e ? [{ sci: { m, e: zeros }, text: `Räkna stegen som kommat flyttas, inte nollorna. Kommat flyttas ${e} steg.` }] : [],
    });
  }
  const e = -randInt(rng, 1, 5);
  const N = mul(m, pow10(e));
  return sciProblem({
    prompt: `Skriv \\(${tex(N)}\\) i grundpotensform.`, m, e,
    data: { expr: plain(N) },
    solution: [`Flytta kommat så att talet hamnar mellan 1 och 10: \\(${tex(m)}\\).`, `Kommat flyttades ${-e} steg åt höger, och ett tal mindre än 1 har en negativ exponent: \\(${tex(N)} = ${sciTex(m, e)}\\).`],
    mistakes: [
      { sci: { m, e: -e }, text: 'Ett tal mindre än 1 har en negativ exponent.' },
      { sci: { m, e: e + 1 }, text: `Räkna stegen som kommat flyttas: från \\(${tex(N)}\\) till \\(${tex(m)}\\) är det ${-e} steg.` },
    ],
  });
}

const nonZero = (rng, lo, hi) => { let x; do x = randInt(rng, lo, hi); while (x === 0); return x; };
const texExp = (a, e) => `${a} \\cdot 10^{${e}}`;
const par = (e) => (e < 0 ? `(${e})` : `${e}`);

function computeSci(rng) {
  let m, n;
  const product = rng() < 0.5;
  do { m = nonZero(rng, -6, 6); n = nonZero(rng, -6, 6); } while ((product ? m + n : m - n) === 0);
  if (product) {
    let a, b;
    do { a = randInt(rng, 2, 4); b = randInt(rng, 2, 4); } while (a * b >= 10);
    return sciProblem({
      prompt: `Beräkna \\((${texExp(a, m)}) \\cdot (${texExp(b, n)})\\) och svara i grundpotensform.`, m: q(a * b), e: m + n,
      data: { expr: `(${a}·10^(${m}))·(${b}·10^(${n}))` },
      solution: [`Multiplicera talen för sig och tiopotenserna för sig: \\(${a} \\cdot ${b} = ${a * b}\\) och \\(10^{${m}} \\cdot 10^{${n}} = 10^{${m} + ${par(n)}} = 10^{${m + n}}\\).`, `Svaret: \\(${sciTex(q(a * b), m + n)}\\)`],
      mistakes: m * n !== m + n ? [{ sci: { m: q(a * b), e: m * n }, text: 'Vid multiplikation adderas exponenterna, de multipliceras inte.' }] : [],
    });
  }
  const pairs = [[4, 2], [6, 2], [8, 2], [6, 3], [9, 3], [8, 4]];
  const [a, b] = pick(rng, pairs);
  return sciProblem({
    prompt: `Beräkna \\(${f(texExp(a, m), texExp(b, n))}\\) och svara i grundpotensform.`, m: q(a / b), e: m - n,
    data: { expr: `(${a}·10^(${m}))/(${b}·10^(${n}))` },
    solution: [`Dela talen för sig och tiopotenserna för sig: \\(${a} / ${b} = ${a / b}\\) och \\(${f(`10^{${m}}`, `10^{${n}}`)} = 10^{${m} - ${par(n)}} = 10^{${m - n}}\\).`, `Svaret: \\(${sciTex(q(a / b), m - n)}\\)`],
    mistakes: m + n !== m - n ? [{ sci: { m: q(a / b), e: m + n }, text: `Vid division subtraheras exponenterna: \\(${m} - ${par(n)} = ${m - n}\\).` }] : [],
  });
}

function rewriteSci(rng) {
  if (rng() < 0.5) {
    let a, b;
    do { a = randInt(rng, 2, 9); b = randInt(rng, 2, 9); } while (a * b < 10);
    const m = nonZero(rng, -6, 6);
    const n = nonZero(rng, -6, 6);
    const ab = q(a * b);
    const M = div(ab, q(10));
    return sciProblem({
      prompt: `Beräkna \\((${texExp(a, m)}) \\cdot (${texExp(b, n)})\\) och svara i grundpotensform.`, m: M, e: m + n + 1,
      data: { expr: `(${a}·10^(${m}))·(${b}·10^(${n}))` },
      solution: [
        `\\(${a} \\cdot ${b} = ${a * b}\\) och \\(10^{${m}} \\cdot 10^{${n}} = 10^{${m + n}}\\), alltså \\(${a * b} \\cdot 10^{${m + n}}\\).`,
        `${a * b} är inte mindre än 10. Flytta kommat ett steg åt vänster och öka exponenten med 1: \\(${a * b} \\cdot 10^{${m + n}} = ${sciTex(M, m + n + 1)}\\).`,
      ],
      mistakes: [{ sci: { m: M, e: m + n }, text: `När kommat flyttas ett steg åt vänster blir exponenten ett större: \\(${a * b} \\cdot 10^{${m + n}} = ${sciTex(M, m + n + 1)}\\).` }],
    });
  }
  // En kvot där talen ger mindre än 1: (2 · 10^5)/(5 · 10^2) = 0,4 · 10^3 = 4 · 10^2.
  const [a, b] = pick(rng, [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5]]);
  let m, n;
  do { m = nonZero(rng, -6, 6); n = nonZero(rng, -6, 6); } while (m - n - 1 === 0);
  const small = q(a, b);
  const M = mul(small, q(10));
  return sciProblem({
    prompt: `Beräkna \\(${f(texExp(a, m), texExp(b, n))}\\) och svara i grundpotensform.`, m: M, e: m - n - 1,
    data: { expr: `(${a}·10^(${m}))/(${b}·10^(${n}))` },
    solution: [
      `\\(\\dfrac{${a}}{${b}} = ${tex(small)}\\) och \\(${f(`10^{${m}}`, `10^{${n}}`)} = 10^{${m} - ${par(n)}} = 10^{${m - n}}\\), alltså \\(${tex(small)} \\cdot 10^{${m - n}}\\).`,
      `${fmt0(small)} är mindre än 1. Flytta kommat ett steg åt höger och minska exponenten med 1: \\(${sciTex(M, m - n - 1)}\\).`,
    ],
    mistakes: [
      { sci: { m: M, e: m - n }, text: `När kommat flyttas ett steg åt höger blir exponenten ett mindre: \\(${tex(small)} \\cdot 10^{${m - n}} = ${sciTex(M, m - n - 1)}\\).` },
      { sci: { m: M, e: m + n - 1 }, text: `Vid division subtraheras exponenterna: \\(${m} - ${par(n)} = ${m - n}\\).` },
    ],
  });
}

const fmt0 = (a) => tex(a).replace('{,}', ',');

export const grundpotensform = {
  id: 'grundpotensform',
  name: 'Grundpotensform',
  generate(rng, variant) {
    if (variant === 0) return writeSci(rng);
    if (variant === 1) return computeSci(rng);
    return rewriteSci(rng);
  },
};
