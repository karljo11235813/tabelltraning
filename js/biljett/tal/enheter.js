// Kategori 12–13 i biljetten Tal och räkning: prefix och enheter, och fart och andra storheter per enhet. Bara
// vanliga prefix (kilo, hekto, deci, centi, milli) och vanliga enheter. Fart löses med proportionellt tänkande, inte
// med formler: 200 km på 40 min är 100 km på 20 min, och då 300 km på 60 min.

import { gcd } from '../../representationer/rational.js';
import { pick, randInt } from '../../representationer/random.js';
import { div, fmt, isInt, mul, q, tex } from '../numbers.js';
import { D, hoursText, numberProblem, plain, pow10, powerProblem, timeProblem } from './common.js';

const cap = (s) => s[0].toUpperCase() + s.slice(1);

// ---------------------------------------------------------------- Prefix och enheter

const PREFIXES = [
  { name: 'kilo', sym: 'k', e: 3, word: 'tusen' },
  { name: 'hekto', sym: 'h', e: 2, word: 'hundra' },
  { name: 'deci', sym: 'd', e: -1, word: 'en tiondel' },
  { name: 'centi', sym: 'c', e: -2, word: 'en hundradel' },
  { name: 'milli', sym: 'm', e: -3, word: 'en tusendel' },
];
const prefixBy = (sym) => PREFIXES.find((p) => p.sym === sym);
// Prefixet som är lätt att blanda ihop med det här.
const CONFUSED = { k: 'h', h: 'k', d: 'c', c: 'm', m: 'c' };

function prefixPower(rng) {
  const p = pick(rng, PREFIXES);
  const other = prefixBy(CONFUSED[p.sym]);
  const mistakes = [{ value: q(other.e), text: `Det är ${other.name} (${other.sym}). ${cap(p.name)} betyder ${p.word}: \\(10^{${p.e}}\\).` }];
  if (p.e < 0) mistakes.push({ value: q(-p.e), text: 'Prefixen för delar (deci, centi, milli) har en negativ exponent.' });
  return powerProblem({
    prompt: `Skriv prefixet ${p.name} (${p.sym}) som en tiopotens.`, base: 10, exponent: p.e,
    data: { prefix: p.sym },
    solution: [`${cap(p.name)} betyder ${p.word}: \\(${tex(pow10(p.e))} = 10^{${p.e}}\\).`],
    mistakes,
  });
}

// Omvandlingarna, med tal som går jämnt ut: [från, till, faktor, sambandet, talen].
const LENGTH_MASS = [
  ['km', 'm', q(1000), '1 km = 1000 m', ['0,5', '1,2', '2', '2,5', '3', '0,25', '4,5']],
  ['m', 'km', q(1, 1000), '1 km = 1000 m', ['500', '250', '1200', '3000', '750', '2500']],
  ['kg', 'g', q(1000), '1 kg = 1000 g', ['0,5', '1,2', '2', '2,5', '3', '0,25', '1,5']],
  ['g', 'kg', q(1, 1000), '1 kg = 1000 g', ['500', '250', '1500', '2000', '750', '3500']],
  ['m', 'cm', q(100), '1 m = 100 cm', ['0,5', '1,2', '2', '3,5', '0,75', '1,5']],
  ['cm', 'm', q(1, 100), '1 m = 100 cm', ['50', '120', '250', '75', '300', '35']],
  ['m', 'mm', q(1000), '1 m = 1000 mm', ['0,5', '2', '1,5', '0,25']],
  ['mm', 'm', q(1, 1000), '1 m = 1000 mm', ['500', '2000', '1500', '250']],
  ['hg', 'g', q(100), '1 hg = 100 g', ['2', '3,5', '1,5', '5']],
  ['g', 'hg', q(1, 100), '1 hg = 100 g', ['300', '250', '50', '800']],
];
const VOLUME = [
  ['l', 'dl', q(10), '1 l = 10 dl', ['2', '1,5', '0,5', '3', '2,5']],
  ['dl', 'l', q(1, 10), '1 l = 10 dl', ['20', '15', '5', '8', '25']],
  ['l', 'cl', q(100), '1 l = 100 cl', ['2', '1,5', '0,5', '0,33', '0,75']],
  ['cl', 'l', q(1, 100), '1 l = 100 cl', ['50', '33', '75', '150', '200']],
  ['l', 'ml', q(1000), '1 l = 1000 ml', ['2', '1,5', '0,5', '0,25']],
  ['ml', 'l', q(1, 1000), '1 l = 1000 ml', ['500', '250', '1500', '750']],
  ['cl', 'dl', q(1, 10), '1 dl = 10 cl', ['50', '20', '35', '15']],
  ['dm³', 'l', q(1), '1 dm³ = 1 l', ['2', '1,5', '0,5', '12']],
  ['cm³', 'ml', q(1), '1 cm³ = 1 ml', ['250', '50', '330', '1000']],
];

function unitChange(rng, table) {
  const [from, to, factor, rel, values] = pick(rng, table);
  const V = D(pick(rng, values));
  const value = mul(V, factor);
  const bigger = factor.num > factor.den;
  const step = isInt(factor)
    ? `\\(${tex(V)} \\cdot ${tex(factor)} = ${tex(value)}\\)`
    : `\\(${tex(V)} / ${tex(div(q(1), factor))} = ${tex(value)}\\)`;
  const why = factor.num === factor.den
    ? `${rel}, så talet är detsamma.`
    : `${rel}, så det blir ${bigger ? 'fler' : 'färre'} ${to} än ${from}: ${to} är en ${bigger ? 'mindre' : 'större'} enhet.`;
  return numberProblem({
    prompt: `Skriv ${fmt(V)} ${from} i ${to}.`,
    value, unit: to,
    data: { value: plain(V), from, to },
    solution: [why, step],
    mistakes: factor.num === factor.den ? [] : [{ value: div(V, factor), text: `Åt fel håll. ${why}` }],
  });
}

export const prefix = {
  id: 'prefix',
  name: 'Prefix och enheter',
  generate(rng, variant) {
    if (variant === 0) return prefixPower(rng);
    if (variant === 1) return unitChange(rng, LENGTH_MASS);
    return unitChange(rng, VOLUME);
  },
};

// ---------------------------------------------------------------- Fart och storheter per enhet

// Stegen från en känd tid till en annan, med sträckan som följer med: 40 min → 200 km, 20 min → 100 km,
// 60 min → 300 km. Ett steg när den ena tiden går jämnt upp i den andra, annars via den största gemensamma delen.
function scaleSteps(fromT, fromV, toT, unitT, unitV) {
  const row = (t, v, why) => `\\(${t}\\) ${unitT} → \\(${tex(v)}\\) ${unitV}${why ? ` (${why})` : ''}`;
  const lines = [row(fromT, fromV)];
  const times = (a, b) => (b > a ? `${b / a} gånger så ${unitT === 'min' ? 'lång tid' : 'mycket'}` : `delat med ${a / b}`);
  if (toT % fromT === 0 || fromT % toT === 0) {
    lines.push(row(toT, mul(fromV, q(toT, fromT)), times(fromT, toT)));
    return lines;
  }
  const g = gcd(fromT, toT);
  lines.push(row(g, mul(fromV, q(g, fromT)), times(fromT, g)));
  lines.push(row(toT, mul(fromV, q(toT, fromT)), times(g, toT)));
  return lines;
}

const ITEMS = ['godis', 'ost', 'kaffe', 'nötter', 'choklad', 'russin'];

function perUnit(rng) {
  const r = rng();
  if (r < 0.65) {
    const label = { 90: '1 h 30 min', 150: '2 h 30 min' };
    let min, km, speed;
    do {
      min = r < 0.5 ? pick(rng, [10, 12, 15, 20, 30, 40, 45]) : pick(rng, [90, 150]);
      km = min > 60 ? randInt(rng, 6, 30) * 10 : randInt(rng, 2, 40);
      speed = (km * 60) / min;
    } while (!Number.isInteger(speed) || speed < 20 || speed > 150 || !Number.isInteger((km * gcd(min, 60)) / min));
    const tid = label[min] ?? `${min} minuter`;
    return numberProblem({
      prompt: `${min > 60 ? 'Ett tåg' : 'En bil'} kör ${km} km på ${tid}. Vilken är medelfarten i km/h?`,
      value: q(speed), unit: 'km/h',
      data: { type: 'speed', km: String(km), minutes: min },
      solution: [`Medelfarten är hur långt den kommer på en timme, alltså 60 minuter.${min > 60 ? ` ${tid} är ${min} minuter.` : ''}`, ...scaleSteps(min, q(km), 60, 'min', 'km'), `Medelfarten är ${speed} km/h.`],
      mistakes: [{ value: q(km, min), text: 'Det är kilometer per minut. På en timme, 60 minuter, kommer man 60 gånger så långt.' }],
    });
  }
  const g = pick(rng, [100, 200, 250, 500]);
  let K, kr;
  do {
    K = randInt(rng, 8, 80) * 5;
    kr = (K * g) / 1000;
  } while (!Number.isInteger(kr));
  return numberProblem({
    prompt: `${g} g ${pick(rng, ITEMS)} kostar ${kr} kr. Vilket är kilopriset?`,
    value: q(K), unit: 'kr/kg',
    data: { type: 'price', grams: g, kr: String(kr) },
    solution: ['Kilopriset är vad ett kilo kostar, och 1 kg = 1000 g.', ...scaleSteps(g, q(kr), 1000, 'g', 'kr'), `Kilopriset är ${K} kr/kg.`],
    mistakes: [{ value: q(kr * 100, g), text: 'Det är priset per hekto (100 g). Ett kilo är 1000 g.' }],
  });
}

const SPEEDS = [40, 50, 60, 80, 90, 100, 120];

function useSpeed(rng) {
  if (rng() < 0.6) {
    let v, km, minutes;
    do {
      v = pick(rng, SPEEDS);
      km = randInt(rng, 2, 30) * 10;
      minutes = (km * 60) / v;
    } while (!Number.isInteger(minutes) || minutes < 20 || minutes > 240 || (minutes % 10 !== 0 && minutes % 15 !== 0) || !Number.isInteger((60 * gcd(v, km)) / v));
    // Sträckan följer med tiden: 60 min → v km, sedan till km.
    const g = gcd(v, km);
    const rows = [`\\(${v}\\) km → \\(60\\) min (det betyder ${v} km/h)`];
    if (km % v === 0 || v % km === 0) rows.push(`\\(${km}\\) km → \\(${minutes}\\) min (${km > v ? `${km / v} gånger så långt` : `delat med ${v / km}`})`);
    else rows.push(`\\(${g}\\) km → \\(${(60 * g) / v}\\) min (delat med ${v / g})`, `\\(${km}\\) km → \\(${minutes}\\) min (${km / g} gånger så långt)`);
    return timeProblem({
      prompt: `Hur lång tid tar det att köra ${km} km med medelfarten ${v} km/h?`,
      minutes,
      data: { type: 'time', km: String(km), speed: v },
      solution: [...rows, `${minutes} minuter är ${hoursText(minutes)}.`],
    });
  }
  let v, t, d;
  do {
    v = pick(rng, [60, 80, 90, 120]);
    t = pick(rng, [10, 15, 20, 30, 40, 45]);
    d = (v * t) / 60;
  } while (!Number.isInteger(d) || !Number.isInteger((v * gcd(t, 60)) / 60));
  return numberProblem({
    prompt: `Hur långt kommer en bil på ${t} minuter om medelfarten är ${v} km/h?`,
    value: q(d), unit: 'km',
    data: { type: 'distance', minutes: t, speed: v },
    solution: [`${v} km/h betyder ${v} km på 60 minuter.`, ...scaleSteps(60, q(v), t, 'min', 'km'), `Bilen kommer ${d} km.`],
    mistakes: [{ value: q(v * t), text: `Farten gäller en timme, inte en minut. ${t} minuter är en del av en timme.` }],
  });
}

const RATE_CHANGES = [
  { from: 'kr/hg', to: 'kr/kg', factor: q(10), values: ['12', '18', '2,5', '9,9', '24', '6,5'], why: '1 kg är 10 hg, så ett kilo kostar 10 gånger så mycket som ett hekto.' },
  { from: 'kr/kg', to: 'kr/hg', factor: q(1, 10), values: ['120', '85', '249', '60', '35', '198'], why: 'Ett hekto är en tiondel av ett kilo, så det kostar en tiondel så mycket.' },
  { from: 'km/min', to: 'km/h', factor: q(60), values: ['1,2', '1,5', '0,8', '2', '0,5', '1,1'], why: 'En timme är 60 minuter, så på en timme kommer man 60 gånger så långt.' },
  { from: 'km/h', to: 'km/min', factor: q(1, 60), values: ['60', '90', '120', '72', '150', '30'], why: 'En minut är en sextiondel av en timme, så på en minut kommer man en sextiondel så långt.' },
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
