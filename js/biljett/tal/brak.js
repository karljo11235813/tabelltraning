// Bråkkategorierna i biljetten Tal och räkning: del av ett bråk och dela med bråk, addera och subtrahera bråk, och
// bråk, blandad form och tid. Variant 0 är den enklaste och variant 2 den svåraste.

import { gcd } from '../../representationer/rational.js';
import { pick, randInt, shuffle } from '../../representationer/random.js';
import { add, fmt, isInt, mul, q, tex } from '../numbers.js';
import { D, fractionProblem, hoursText, plain, texFrac, texMixed, timeProblem } from './common.js';

const SIMPLEST = 'Svara i bråkform i enklaste form.';
const MIXED = 'Svara i blandad form i enklaste form.';
// När svaret är ett heltal sägs inget om bråkform, så att 12 är ett svar som stämmer med uppgiften.
const ENKLASTE = 'Svara i enklaste form.';

// Formen som uppgiften säger, efter svaret, och rutorna som passar den (inputs.js): under 1 bråkform med bara täljare
// och nämnare, över 1 blandad form och ett heltal i enklaste form, båda med heltalsrutan (form 'mixed').
function answerForm(value) {
  if (isInt(value)) return { form: 'mixed', say: ENKLASTE };
  if (Math.abs(value.num) > value.den) return { form: 'mixed', say: MIXED };
  return { form: 'simplest', say: SIMPLEST };
}
const lcm = (a, b) => (a * b) / gcd(a, b);
const f = (a, b) => `\\dfrac{${a}}{${b}}`;

// Ett äkta, förkortat bråk med nämnaren b.
function properNumerator(rng, b) {
  let a;
  do a = randInt(rng, 1, b - 1); while (gcd(a, b) !== 1);
  return a;
}

// "= 26/48 = 13/24", och blandad form när svaret är större än 1.
function resultLines(num, den) {
  const value = q(num, den);
  const reduced = value.den !== den ? ` = ${texFrac(value)}` : '';
  const lines = [`\\(${f(num, den)}${reduced}\\)${reduced ? ' (förkortat)' : ''}`];
  if (!isInt(value) && Math.abs(value.num) > value.den) lines.push(`I blandad form: \\(${texMixed(value)}\\).`);
  return { value, lines };
}

// Raderna efter uträkningen: förkortningen och blandad form, när de behövs.
const tail = (lines) => lines.filter((l) => l.includes('förkortat') || l.startsWith('I blandad'));

// Det inverterade bråket b/a, som ett heltal när a är 1.
const inverted = (a, b) => (a === 1 ? `${b}` : f(b, a));

const ADDED_BOTH = 'Du lade ihop både täljarna och nämnarna. Förläng först till samma nämnare och lägg sedan bara ihop täljarna.';

// ---------------------------------------------------------------- 5 Addera och subtrahera bråk

function plusDifferent(rng) {
  let b, d;
  do {
    b = pick(rng, [2, 3, 4, 5, 6, 8, 10, 12]);
    d = pick(rng, [2, 3, 4, 5, 6, 8, 10, 12]);
  } while (b === d || lcm(b, d) > 24);
  const a = properNumerator(rng, b);
  const c = properNumerator(rng, d);
  const minus = rng() < 0.3 && a * d > c * b;
  const op = minus ? '-' : '+';
  const L = lcm(b, d);
  const A = a * (L / b);
  const C = c * (L / d);
  const { value, lines } = resultLines(minus ? A - C : A + C, L);
  const { form, say } = answerForm(value);
  return fractionProblem({
    prompt: `Beräkna \\(${f(a, b)} ${op} ${f(c, d)}\\). ${say}`,
    value,
    form,
    data: { expr: `${a}/${b}${op}${c}/${d}` },
    solution: [
      `Minsta gemensamma nämnare för ${b} och ${d} är ${L}.`,
      `\\(${f(a, b)} ${op} ${f(c, d)} = ${f(A, L)} ${op} ${f(C, L)} = ${f(minus ? A - C : A + C, L)}\\)`,
      ...tail(lines),
    ],
    mistakes: minus ? [] : [{ value: q(a + c, b + d), text: ADDED_BOTH }],
  });
}

const NAMES = ['Liam', 'Ida', 'Omar', 'Sara', 'Noah', 'Ella', 'Leo', 'Maja', 'Elias', 'Nora'];

// Två personer plockar var sin stambråksdel, och gemensam nämnare högst 12.
function whatIsLeft(rng) {
  let dens;
  do {
    dens = shuffle([2, 3, 4, 6, 8, 12], rng).slice(0, 2);
  } while (dens.reduce((s, x) => s + 1 / x, 0) >= 1 || dens.reduce(lcm, 1) > 12);
  const names = shuffle(NAMES, rng).slice(0, dens.length);
  const L = dens.reduce(lcm, 1);
  const parts = dens.map((x) => L / x);
  const left = L - parts.reduce((s, x) => s + x, 0);
  const { value, lines } = resultLines(left, L);
  const picked = dens.reduce((s, x) => add(s, q(1, x)), q(0));
  return fractionProblem({
    prompt: `${names[0]} plockar \\(${f(1, dens[0])}\\) av äpplena och ${names[1]} plockar \\(${f(1, dens[1])}\\). Hur stor del av äpplena är kvar? ${SIMPLEST}`,
    value,
    data: { expr: `1${dens.map((x) => `-1/${x}`).join('')}` },
    solution: [
      'Alla äpplen är 1 hel. Det som finns kvar är 1 minus delarna som är plockade.',
      `Gemensam nämnare ${L}: \\(1 ${dens.map((x) => `- ${f(1, x)}`).join(' ')} = ${f(L, L)} ${parts.map((p) => `- ${f(p, L)}`).join(' ')} = ${f(left, L)}\\)`,
      ...tail(lines),
    ],
    mistakes: [{ value: picked, text: 'Det är delen som är plockad. Det som finns kvar är 1 minus den delen.' }],
  });
}

function unitFractions(rng) {
  let a, b;
  do {
    a = randInt(rng, 2, 8);
    b = randInt(rng, 2, 8);
  } while (a === b || lcm(a, b) > 24);
  const L = lcm(a, b);
  const { value, lines } = resultLines(L / a + L / b, L);
  const pool = rng() < 0.5;
  return fractionProblem({
    prompt: pool
      ? `Pump A fyller \\(${f(1, a)}\\) av en pool på en timme och pump B fyller \\(${f(1, b)}\\). Hur stor del av poolen fyller de tillsammans på en timme? ${SIMPLEST}`
      : `Beräkna \\(${f(1, a)} + ${f(1, b)}\\). ${SIMPLEST}`,
    value,
    data: { expr: `1/${a}+1/${b}` },
    solution: [
      `Gemensam nämnare ${L}: \\(${f(1, a)} + ${f(1, b)} = ${f(L / a, L)} + ${f(L / b, L)} = ${f(L / a + L / b, L)}\\)`,
      ...tail(lines),
    ],
    mistakes: [{ value: q(2, a + b), text: ADDED_BOTH }],
  });
}

export const brakPlus = {
  id: 'brak-plus',
  name: 'Addera och subtrahera bråk',
  generate(rng, variant) {
    if (variant === 0) return unitFractions(rng);
    if (variant === 1) return plusDifferent(rng);
    return whatIsLeft(rng);
  },
};

// ---------------------------------------------------------------- 6 Del av ett bråk och dela med bråk

const PART_WORDS = [['hälften', 'Hälften', 2], ['en tredjedel', 'En tredjedel', 3], ['en fjärdedel', 'En fjärdedel', 4]];

function partOf(rng) {
  const [word, Word, k] = pick(rng, PART_WORDS);
  const b = randInt(rng, 2, 9);
  const a = rng() < 0.6 ? 1 : properNumerator(rng, b);
  const asWords = rng() < 0.7;
  const { value, lines } = resultLines(a, b * k);
  return fractionProblem({
    prompt: asWords ? `Vad är ${word} av \\(${f(a, b)}\\)? ${SIMPLEST}` : `Hur mycket är \\(${f(1, k)}\\) av \\(${f(a, b)}\\)? ${SIMPLEST}`,
    value,
    data: { expr: `(1/${k})·(${a}/${b})`, words: asWords },
    solution: [
      `${asWords ? Word : `\\(${f(1, k)}\\)`} av något är samma sak som \\(${f(1, k)} \\cdot\\) det, alltså att dela det i ${k} lika delar.`,
      `\\(${f(1, k)} \\cdot ${f(a, b)} = ${f(a, b * k)}\\)`,
      ...tail(lines),
    ],
    mistakes: [{ value: q(a * k, b), text: `Du multiplicerade med ${k}. ${asWords ? Word : `\\(${f(1, k)}\\)`} av ett tal är mindre än talet: nämnaren blir ${k} gånger större.` }],
  });
}

// Ett bråk delat med ett stambråk: 3/4 ÷ 1/6.
function fractionByFraction(rng) {
  const c = 1;
  let a, b, d;
  do {
    b = randInt(rng, 2, 8);
    d = randInt(rng, 2, 8);
    a = properNumerator(rng, b);
  } while (a * d === c * b);
  const { value, lines } = resultLines(a * d, b * c);
  const { form, say } = answerForm(value);
  return fractionProblem({
    prompt: `Beräkna \\(${f(a, b)} \\div ${f(c, d)}\\). ${say}`,
    value,
    form,
    data: { expr: `(${a}/${b})/(${c}/${d})` },
    solution: [
      c === 1
        ? `Att dela med \\(${f(c, d)}\\) är samma sak som att multiplicera med ${d}.`
        : `Att dela med \\(${f(c, d)}\\) är samma sak som att multiplicera med det inverterade bråket \\(${f(d, c)}\\).`,
      `\\(${f(a, b)} \\cdot ${inverted(c, d)} = ${f(a * d, b * c)}\\)`,
      ...tail(lines),
    ],
    mistakes: [{ value: q(a * c, b * d), text: `Du multiplicerade med \\(${f(c, d)}\\). Att dela med ett bråk är att multiplicera med det inverterade bråket \\(${inverted(c, d)}\\).` }],
  });
}

function wholeByFraction(rng) {
  if (rng() < 0.3) {
    const h = randInt(rng, 1, 5);
    const [pn, pd] = pick(rng, [[1, 2], [1, 4], [3, 4]]);
    const div4 = pick(rng, pd === 2 ? [2, 4] : [4]);
    const top = h * pd + pn;
    const { value, lines } = resultLines(top * div4, pd);
    const { form, say } = answerForm(value);
    return fractionProblem({
      prompt: `Beräkna \\(${h}\\tfrac{${pn}}{${pd}} \\div ${f(1, div4)}\\). ${say}`,
      value,
      form,
      data: { expr: `(${h}+${pn}/${pd})/(1/${div4})` },
      solution: [
        `Hur många \\(${f(1, div4)}\\) ryms i \\(${h}\\tfrac{${pn}}{${pd}}\\)? Skriv talet som ett bråk: \\(${h}\\tfrac{${pn}}{${pd}} = ${f(top, pd)}\\).`,
        `Att dela med \\(${f(1, div4)}\\) är att multiplicera med ${div4}: \\(${f(top, pd)} \\cdot ${div4} = ${f(top * div4, pd)}\\)`,
        ...tail(lines),
      ],
      mistakes: [{ value: q(top, pd * div4), text: `Du multiplicerade med \\(${f(1, div4)}\\). Det ryms ${div4} \\(${f(1, div4)}\\) i varje hel, så svaret blir större.` }],
    });
  }
  // Ett heltal delat med ett bråk där täljaren går jämnt upp i heltalet: 6 ÷ 3/4 = 8.
  let a, b, n;
  do {
    a = randInt(rng, 1, 4);
    b = randInt(rng, a + 1, 8);
    n = a * randInt(rng, 1, 3);
  } while (gcd(a, b) !== 1);
  const { value, lines } = resultLines(n * b, a);
  const { form, say } = answerForm(value);
  return fractionProblem({
    prompt: `Beräkna \\(${n} \\div ${f(a, b)}\\). ${say}`,
    value,
    form,
    data: { expr: `${n}/(${a}/${b})` },
    solution: [
      `Hur många \\(${f(a, b)}\\) ryms i ${n}? Att dela med \\(${f(a, b)}\\) är att multiplicera med \\(${inverted(a, b)}\\).`,
      a === 1 ? `\\(${n} \\cdot ${b} = ${n * b}\\)` : `\\(${n} \\cdot ${f(b, a)} = ${f(n * b, a)}\\)`,
      ...tail(lines),
    ],
    mistakes: [{ value: q(n * a, b), text: `Du multiplicerade med \\(${f(a, b)}\\). Att dela med ett tal mindre än 1 ger ett större svar.` }],
  });
}

export const brakDel = {
  id: 'brak-del',
  name: 'Del av ett bråk och dela med bråk',
  generate(rng, variant) {
    if (variant === 0) return partOf(rng);
    if (variant === 1) return fractionByFraction(rng);
    return wholeByFraction(rng);
  },
};

// ---------------------------------------------------------------- 7 Bråk, blandad form och tid

function toMixed(rng) {
  const b = randInt(rng, 2, 8);
  let a;
  do a = randInt(rng, b + 1, 4 * b - 1); while (a % b === 0 || gcd(a, b) !== 1);
  const w = Math.floor(a / b);
  const r = a % b;
  const value = q(a, b);
  return fractionProblem({
    prompt: `Skriv \\(${f(a, b)}\\) i blandad form.`,
    value,
    form: 'mixed',
    data: { expr: `${a}/${b}` },
    answer: `\\(${texMixed(value)}\\)`,
    solution: [`${b} går ${w} gånger i ${a}, med ${r} över: \\(${a} = ${w} \\cdot ${b} + ${r}\\).`, `\\(${f(a, b)} = ${w}\\tfrac{${r}}{${b}}\\)`],
    mistakes: [{ value: q(r, b), text: `Du glömde de hela: ${b} går ${w} gånger i ${a}.` }],
  });
}

function fractionHours(rng) {
  const b = pick(rng, [2, 3, 4, 5, 6]);
  let a;
  do a = randInt(rng, 1, 4 * b - 1); while (a % b === 0 || gcd(a, b) !== 1 || a * 4 <= b);
  const minutes = (a * 60) / b;
  const w = Math.floor(a / b);
  const r = a % b;
  const mixed = w > 0 && rng() < 0.4;
  const shown = mixed ? `${w}\\tfrac{${r}}{${b}}` : f(a, b);
  const per = 60 / b;
  const mistakes = b === 3 ? [{ value: q(w * 60 + (r === 1 ? 33 : 66)), text: `En tredjedels timme är inte 33 minuter. \\(${f(1, 3)}\\) av 60 minuter är 20 minuter.` }] : [];
  return timeProblem({
    prompt: `Hur många timmar och minuter är \\(${shown}\\) h?`,
    minutes,
    data: { expr: mixed ? `${w}+${r}/${b}` : `${a}/${b}` },
    solution: [
      `En timme är 60 minuter, så \\(${f(1, b)}\\) h är \\(60 / ${b} = ${per}\\) minuter.`,
      w > 0
        ? `\\(${f(a, b)} = ${w}\\tfrac{${r}}{${b}}\\): ${w} h och \\(${r} \\cdot ${per} = ${r * per}\\) min, alltså ${hoursText(minutes)}.`
        : `\\(${f(a, b)}\\) h är \\(${a} \\cdot ${per} = ${minutes}\\) minuter.`,
    ],
    mistakes,
  });
}

// Bara tiondelar: hundradelar av en timme (3,55 h) är för svåra att räkna i huvudet.
const DECIMAL_PARTS = ['0,1', '0,2', '0,3', '0,4', '0,5', '0,6', '0,7', '0,8', '0,9'];

function decimalHours(rng) {
  const whole = randInt(rng, 0, 5);
  const part = pick(rng, DECIMAL_PARTS);
  const P = D(part);
  const H = add(q(whole), P);
  const partMinutes = mul(P, q(60)).num;
  const minutes = whole * 60 + partMinutes;
  const digits = Number(part.slice(2).padEnd(2, '0'));
  return timeProblem({
    prompt: `Hur många timmar och minuter är ${fmt(H)} h?`,
    minutes,
    data: { expr: plain(H) },
    solution: [
      `${fmt(P)} h är ${fmt(P)} av 60 minuter: \\(${tex(P)} \\cdot 60 = ${partMinutes}\\) minuter.`,
      `${fmt(H)} h är ${hoursText(minutes)}.`,
    ],
    mistakes: [{ value: q(whole * 60 + digits), text: `${fmt(P)} h är inte ${digits} minuter. En timme har 60 minuter, så ${fmt(P)} h är \\(${tex(P)} \\cdot 60 = ${partMinutes}\\) minuter.` }],
  });
}

export const brakTid = {
  id: 'brak-tid',
  name: 'Bråk, blandad form och tid',
  generate(rng, variant) {
    if (variant === 0) return toMixed(rng);
    if (variant === 1) return fractionHours(rng);
    return decimalHours(rng);
  },
};

