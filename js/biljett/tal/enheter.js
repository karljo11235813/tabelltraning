// Kategori 12–13 i biljetten Tal och räkning: prefix och enheter, och fart och andra storheter per enhet.

import { pick, randInt } from '../../representationer/random.js';
import { decimals, div, fmt, isInt, mul, q, tex } from '../numbers.js';
import { D, hoursText, numberProblem, plain, pow10, powerProblem, sciProblem, sciTex, timeProblem } from './common.js';
import { normalizeSci } from '../forms.js';

const MICRO = 'µ';
const f = (a, b) => `\\dfrac{${a}}{${b}}`;

// ---------------------------------------------------------------- 12 Prefix och enheter

const PREFIXES = [
  { name: 'giga', sym: 'G', e: 9, word: 'en miljard' },
  { name: 'mega', sym: 'M', e: 6, word: 'en miljon' },
  { name: 'kilo', sym: 'k', e: 3, word: 'tusen' },
  { name: 'hekto', sym: 'h', e: 2, word: 'hundra' },
  { name: 'deci', sym: 'd', e: -1, word: 'en tiondel' },
  { name: 'centi', sym: 'c', e: -2, word: 'en hundradel' },
  { name: 'milli', sym: 'm', e: -3, word: 'en tusendel' },
  { name: 'mikro', sym: MICRO, e: -6, word: 'en miljondel' },
  { name: 'nano', sym: 'n', e: -9, word: 'en miljarddel' },
];
const prefixBy = (sym) => PREFIXES.find((p) => p.sym === sym);
const cap = (s) => s[0].toUpperCase() + s.slice(1);
// Prefixet som är lätt att blanda ihop med det här.
const CONFUSED = { G: 'M', M: 'G', k: 'h', h: 'k', d: 'c', c: 'd', m: MICRO, [MICRO]: 'm', n: MICRO };

function prefixPower(rng) {
  const p = pick(rng, PREFIXES);
  const other = prefixBy(CONFUSED[p.sym]);
  const mistakes = [{ value: q(other.e), text: `Det är ${other.name} (${other.sym}). ${cap(p.name)} betyder ${p.word}: \\(10^{${p.e}}\\).` }];
  if (p.e < 0) mistakes.push({ value: q(-p.e), text: 'Prefixen för små delar (deci, centi, milli, mikro, nano) har en negativ exponent.' });
  return powerProblem({
    prompt: `Skriv prefixet ${p.name} (${p.sym}) som en tiopotens.`, base: 10, exponent: p.e,
    data: { prefix: p.sym },
    solution: [`${cap(p.name)} betyder ${p.word}: \\(${tex(pow10(p.e))} = 10^{${p.e}}\\).`],
    mistakes,
  });
}

const QUANTITIES = [
  { unit: 'm', name: 'meter', prefixes: ['G', 'M', 'k', 'm', MICRO, 'n'] },
  { unit: 'W', name: 'watt', prefixes: ['G', 'M', 'k', 'm'] },
  { unit: 'g', name: 'gram', prefixes: ['k', 'm', MICRO] },
  { unit: 'm/s', name: 'm/s', prefixes: ['G', 'M', 'k'] },
];

function prefixToSci(rng) {
  const quantity = pick(rng, QUANTITIES);
  const p = prefixBy(pick(rng, quantity.prefixes));
  const V = D(pick(rng, ['0,3', '0,8', '2', '4,5', '12', '25', '300']));
  const { m, e } = normalizeSci({ m: V, e: p.e });
  const unitText = quantity.unit === 'm/s' ? `${p.sym}m/s` : `${p.sym}${quantity.unit}`;
  const other = prefixBy(CONFUSED[p.sym]);
  const mistakes = [{ sci: { m, e: e - p.e + other.e }, text: `${cap(p.name)} betyder \\(10^{${p.e}}\\), inte \\(10^{${other.e}}\\) som ${other.name}.` }];
  if (p.e < 0) mistakes.push({ sci: { m, e: e - 2 * p.e }, text: 'Prefixen för små delar har en negativ exponent.' });
  const moved = !eq1(V) ? [`\\(${tex(V)} \\cdot 10^{${p.e}} = ${sciTex(m, e)}\\): talet framför 10 ska vara minst 1 och mindre än 10.`] : [];
  return sciProblem({
    prompt: `Skriv ${fmt(V)} ${unitText} i ${quantity.name} i grundpotensform.`, m, e,
    data: { value: plain(V), prefix: p.sym, unit: quantity.unit },
    solution: [`${cap(p.name)} (${p.sym}) betyder \\(10^{${p.e}}\\), så ${fmt(V)} ${unitText} \\(= ${tex(V)} \\cdot 10^{${p.e}}\\) ${quantity.unit}.`, ...moved],
    mistakes,
  });
}

// V står redan i grundpotensform (1 ≤ V < 10).
const eq1 = (V) => !(V.num < V.den) && V.num < 10 * V.den;

const UNIT_CHANGES = [
  { from: 'cm', to: 'mm', factor: q(10), rel: '1 cm = 10 mm' },
  { from: 'mm', to: 'cm', factor: q(1, 10), rel: '1 cm = 10 mm' },
  { from: 'm', to: 'cm', factor: q(100), rel: '1 m = 100 cm' },
  { from: 'cm', to: 'm', factor: q(1, 100), rel: '1 m = 100 cm' },
  { from: 'dl', to: 'l', factor: q(1, 10), rel: '1 l = 10 dl' },
  { from: 'l', to: 'dl', factor: q(10), rel: '1 l = 10 dl' },
  { from: 'cl', to: 'dl', factor: q(1, 10), rel: '1 dl = 10 cl' },
  { from: 'l', to: 'cl', factor: q(100), rel: '1 l = 100 cl' },
  { from: 'ml', to: 'dl', factor: q(1, 100), rel: '1 dl = 100 ml' },
  { from: 'dm³', to: 'l', factor: q(1), rel: '1 dm³ = 1 l' },
  { from: 'cm³', to: 'ml', factor: q(1), rel: '1 cm³ = 1 ml' },
  { from: 'dm³', to: 'dl', factor: q(10), rel: '1 dm³ = 1 l = 10 dl' },
];
const TO_SMALLER = ['0,12', '0,5', '1,2', '2,5', '3', '0,04', '0,8', '4,5'];
const TO_BIGGER = ['3', '12', '35', '40', '250', '6', '8,5', '75'];

// Omvandlingen med faktorn: rätt svar, lösningen och felet åt andra hållet.
function convert(V, change, kind) {
  const { from, to, factor, rel } = change;
  const value = mul(V, factor);
  const bigger = factor.num > factor.den;
  const step = isInt(factor)
    ? `\\(${tex(V)} \\cdot ${tex(factor)} = ${tex(value)}\\)`
    : `\\(${tex(V)} / ${tex(div(q(1), factor))} = ${tex(value)}\\)`;
  const why = factor.num === factor.den
    ? `${rel}, så talet är detsamma.`
    : `${rel}, så det blir ${bigger ? 'fler' : 'färre'} ${to} än ${from}: ${to} är en ${bigger ? 'mindre' : 'större'} enhet.`;
  const wrong = factor.num === factor.den ? [] : [{ value: div(V, factor), text: `Åt fel håll. ${why}` }];
  return { value, solution: [`${kind}${why}`, step], mistakes: wrong };
}

function unitChange(rng) {
  const change = pick(rng, UNIT_CHANGES);
  const V = D(pick(rng, change.factor.num >= change.factor.den ? TO_SMALLER : TO_BIGGER));
  const { value, solution, mistakes } = convert(V, change, '');
  return numberProblem({
    prompt: `Skriv ${fmt(V)} ${change.from} i ${change.to}.`,
    value, unit: change.to,
    data: { value: plain(V), from: change.from, to: change.to },
    solution, mistakes,
  });
}

export const prefix = {
  id: 'prefix',
  name: 'Prefix och enheter',
  generate(rng, variant) {
    if (variant === 0) return prefixPower(rng);
    if (variant === 1) return prefixToSci(rng);
    return unitChange(rng);
  },
};

// ---------------------------------------------------------------- 13 Fart och storheter per enhet

const ITEMS = ['godis', 'ost', 'kaffe', 'nötter', 'choklad', 'russin'];

function perUnit(rng) {
  const r = rng();
  if (r < 0.4) {
    let km, min, speed;
    do {
      min = pick(rng, [2, 3, 4, 5, 6, 10, 12, 15, 20, 30, 40, 45]);
      km = randInt(rng, 1, 30);
      speed = (km * 60) / min;
    } while (!Number.isInteger(speed) || speed < 10 || speed > 200);
    const times = 60 / min;
    return numberProblem({
      prompt: `En bil kör ${km} km på ${min} minuter. Vilken är bilens medelfart i km/h?`,
      value: q(speed), unit: 'km/h',
      data: { type: 'speed', km: String(km), minutes: min },
      solution: Number.isInteger(times)
        ? [`En timme är 60 minuter, alltså ${times} gånger så lång tid som ${min} minuter.`, `På en timme kör bilen ${times} gånger så långt: \\(${km} \\cdot ${times} = ${speed}\\) km.`, `Medelfarten är ${speed} km/h.`]
        : [`En timme är 60 minuter, alltså \\(${f(60, min)}\\) gånger så lång tid som ${min} minuter.`, `På en timme kör bilen \\(${km} \\cdot ${f(60, min)} = ${speed}\\) km, så medelfarten är ${speed} km/h.`],
      mistakes: [{ value: q(km, min), text: 'Det är kilometer per minut. En timme är 60 minuter, så på en timme kör bilen 60 gånger så långt.' }],
    });
  }
  if (r < 0.65) {
    const [T, label] = pick(rng, [[90, '1 h 30 min'], [135, '2 h 15 min'], [45, '45 min'], [150, '2 h 30 min'], [75, '1 h 15 min']]);
    let km, speed;
    do {
      km = randInt(rng, 6, 40) * 10;
      speed = (km * 60) / T;
    } while (!Number.isInteger(speed) || speed < 40 || speed > 200);
    const hours = q(T, 60);
    return numberProblem({
      prompt: `Ett tåg kör ${km} km på ${label}. Vilken är tågets medelfart i km/h?`,
      value: q(speed), unit: 'km/h',
      data: { type: 'speed', km: String(km), minutes: T },
      solution: [`${label} är \\(${tex(hours)}\\) h, eftersom ${T % 60} minuter är \\(${f(T % 60, 60)} = ${tex(q(T % 60, 60))}\\) h.`, `Medelfarten är sträckan delad med tiden: \\(${f(km, tex(hours))} = ${speed}\\) km/h.`],
      mistakes: [{ value: div(q(km), D(`${Math.floor(T / 60)},${T % 60}`)), text: `${label} är inte ${Math.floor(T / 60)},${T % 60} h. Minuterna är delar av 60: ${T % 60} minuter är \\(${tex(q(T % 60, 60))}\\) h.` }],
    });
  }
  const g = pick(rng, [100, 200, 250, 500]);
  const K = randInt(rng, 4, 80) * 5;
  const kr = q(K * g, 1000);
  const times = 1000 / g;
  return numberProblem({
    prompt: `${g} g ${pick(rng, ITEMS)} kostar ${fmt(kr)} kr. Vilket är kilopriset?`,
    value: q(K), unit: 'kr/kg',
    data: { type: 'price', grams: g, kr: plain(kr) },
    solution: [`1 kg = 1000 g, alltså ${times} gånger så mycket som ${g} g.`, `Kilopriset är \\(${tex(kr)} \\cdot ${times} = ${K}\\) kr/kg.`],
    mistakes: [{ value: div(mul(kr, q(100)), q(g)), text: 'Det är priset per hekto (100 g). Ett kilo är 1000 g.' }],
  });
}

const SPEEDS = [40, 50, 60, 72, 80, 90, 100, 120, 150, 180, 200];

function useSpeed(rng) {
  if (rng() < 0.6) {
    let v, km, minutes;
    do {
      v = pick(rng, SPEEDS);
      km = randInt(rng, 1, 40) * 10;
      minutes = (km * 60) / v;
    } while (!Number.isInteger(minutes) || minutes < 10 || minutes > 300 || minutes % 60 === 0);
    return timeProblem({
      prompt: `Hur lång tid tar det att köra ${km} km med medelfarten ${v} km/h?`,
      minutes,
      data: { type: 'time', km: String(km), speed: v },
      solution: [`Tiden är sträckan delad med farten: \\(${f(km, v)}\\) h.`, `I minuter: \\(${f(km, v)} \\cdot 60 = ${minutes}\\) min, alltså ${hoursText(minutes)}.`],
    });
  }
  let v, t, d;
  do {
    v = pick(rng, SPEEDS);
    t = pick(rng, [10, 15, 20, 30, 40, 45]);
    d = (v * t) / 60;
  } while (!Number.isInteger(d));
  const part = q(t, 60);
  return numberProblem({
    prompt: `Hur långt kommer en bil på ${t} minuter om medelfarten är ${v} km/h?`,
    value: q(d), unit: 'km',
    data: { type: 'distance', minutes: t, speed: v },
    solution: [`${t} minuter är \\(${f(t, 60)}${decimals(part) !== null ? ` = ${tex(part)}` : ''}\\) h.`, `Sträckan är farten gånger tiden: \\(${v} \\cdot ${f(t, 60)} = ${d}\\) km.`],
    mistakes: [{ value: q(v * t), text: `Farten gäller per timme, inte per minut. ${t} minuter är \\(${f(t, 60)}\\) h.` }],
  });
}

const RATE_CHANGES = [
  { from: 'kr/hg', to: 'kr/kg', factor: q(10), values: ['12', '18', '2,5', '9,9', '24', '6,5'], why: '1 kg = 10 hg, så priset för ett kilo är 10 gånger priset för ett hekto.' },
  { from: 'kr/kg', to: 'kr/hg', factor: q(1, 10), values: ['120', '85', '249', '60', '35', '198'], why: 'Ett hekto är en tiondel av ett kilo, så priset per hekto är en tiondel av kilopriset.' },
  { from: 'km/min', to: 'km/h', factor: q(60), values: ['1,2', '1,5', '0,8', '2', '0,5', '1,1'], why: 'En timme är 60 minuter, så på en timme kommer man 60 gånger så långt.' },
  { from: 'km/h', to: 'km/min', factor: q(1, 60), values: ['60', '90', '120', '72', '150', '30'], why: 'En minut är en sextiondel av en timme, så på en minut kommer man en sextiondel så långt.' },
  { from: 'Gm/s', to: 'km/s', factor: q(1000000), values: ['0,3', '0,2', '1,5', '0,12'], why: '1 Gm = \\(10^9\\) m = \\(10^6\\) km.' },
];

function rateChange(rng) {
  const change = pick(rng, RATE_CHANGES);
  const V = D(pick(rng, change.values));
  const value = mul(V, change.factor);
  const step = isInt(change.factor)
    ? `\\(${tex(V)} \\cdot ${tex(change.factor)} = ${tex(value)}\\)`
    : `\\(${tex(V)} / ${tex(div(q(1), change.factor))} = ${tex(value)}\\)`;
  return numberProblem({
    prompt: `Skriv ${fmt(V)} ${change.from} i ${change.to}.`,
    value, unit: change.to,
    data: { value: plain(V), from: change.from, to: change.to },
    solution: [change.why, step],
    mistakes: [{ value: div(V, change.factor), text: `Åt fel håll. ${change.why}` }],
  });
}

export const fart = {
  id: 'fart',
  name: 'Fart och storheter per enhet',
  generate(rng, variant) {
    if (variant === 0) return perUnit(rng);
    if (variant === 1) return useSpeed(rng);
    return rateChange(rng);
  },
};

