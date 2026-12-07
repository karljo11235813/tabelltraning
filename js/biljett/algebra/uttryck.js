// Kategori 1–3 i biljetten Algebra: värdet av ett uttryck, teckna uttryck och samla termer. Variant 0 är den
// enklaste och variant 2 den svåraste: i biljetten kommer de i den ordningen.

import { pick, randInt } from '../../representationer/random.js';
import { q } from '../numbers.js';
import { expressionProblem, numberProblem, texPar } from './common.js';
import { P, polyAscii, termAscii, termTex } from './poly.js';

// ---------------------------------------------------------------- Värdet av ett uttryck

const IN = 'Sätt in talen i stället för bokstäverna. Gånger går före plus och minus.';

function valueTwo(rng) {
  const a = randInt(rng, 2, 9);
  const b = randInt(rng, 2, 9);
  const x = randInt(rng, 1, 10);
  let y;
  do y = randInt(rng, 1, 10); while (y === x);
  const value = a * x - b * y;
  return numberProblem({
    prompt: `Beräkna värdet av \\(${a}x - ${b}y\\) när \\(x = ${x}\\) och \\(y = ${y}\\).`,
    value: q(value),
    data: { expr: `${a}x-${b}y`, values: { x, y } },
    solution: [IN, `\\(${a} \\cdot ${x} - ${b} \\cdot ${y} = ${a * x} - ${b * y} = ${value}\\)`],
    mistakes: [{ value: q(a * y - b * x), text: `Du satte in talen på fel ställe. \\(x = ${x}\\) ska stå där det står \\(x\\): \\(${a} \\cdot ${x}\\).` }],
  });
}

// c ± a·x·y där y är negativt.
function valueNegative(rng) {
  const c = randInt(rng, 10, 20);
  const a = randInt(rng, 2, 4);
  const x = randInt(rng, 2, 5);
  const y = -randInt(rng, 2, 5);
  const plus = rng() < 0.5;
  const prod = a * x * y;
  const value = plus ? c + prod : c - prod;
  const op = plus ? '+' : '-';
  return numberProblem({
    prompt: `Beräkna värdet av \\(${c} ${op} ${a}xy\\) när \\(x = ${x}\\) och \\(y = ${y}\\).`,
    value: q(value),
    data: { expr: `${c}${op}${a}xy`, values: { x, y } },
    solution: [
      `${IN} Sätt parentes runt det negativa talet.`,
      `\\(${a} \\cdot ${x} \\cdot (${y}) = ${prod}\\)`,
      `\\(${c} ${op} ${texPar(prod)} = ${value}\\)`,
    ],
    mistakes: [{ value: q(plus ? c - prod : c + prod), text: `Tecknet blev fel. \\(${a} \\cdot ${x} \\cdot (${y}) = ${prod}\\), och ${plus ? `plus ${texPar(prod)} är minus ${-prod}` : `minus ${texPar(prod)} är plus ${-prod}`}.` }],
  });
}

// a·x² eller x² − b·x med ett negativt x.
function valuePower(rng) {
  const x = -randInt(rng, 2, 5);
  const sq = x * x;
  if (rng() < 0.5) {
    const a = randInt(rng, 2, 4);
    const value = a * sq;
    return numberProblem({
      prompt: `Beräkna värdet av \\(${a}x^2\\) när \\(x = ${x}\\).`,
      value: q(value),
      data: { expr: `${a}x^2`, values: { x } },
      solution: [`Potensen gäller bara \\(x\\). Räkna först \\(x^2 = (${x})^2 = ${sq}\\).`, `\\(${a} \\cdot ${sq} = ${value}\\)`],
      mistakes: [
        { value: q(-value), text: `\\((${x})^2 = (${x}) \\cdot (${x}) = ${sq}\\). Minus gånger minus blir plus, så en kvadrat är aldrig negativ.` },
        { value: q(a * a * sq), text: `Potensen gäller bara \\(x\\), inte \\(${a}x\\). Räkna \\(x^2\\) först och multiplicera sedan med ${a}.` },
      ],
    });
  }
  const b = randInt(rng, 2, 6);
  const value = sq - b * x;
  return numberProblem({
    prompt: `Beräkna värdet av \\(x^2 - ${b}x\\) när \\(x = ${x}\\).`,
    value: q(value),
    data: { expr: `x^2-${b}x`, values: { x } },
    solution: [`Sätt in \\(${x}\\) med parentes: \\((${x})^2 - ${b} \\cdot (${x})\\).`, `\\(${sq} - (${b * x}) = ${sq} + ${-b * x} = ${value}\\)`],
    mistakes: [
      { value: q(-sq - b * x), text: `\\((${x})^2 = ${sq}\\), inte \\(${-sq}\\). Minus gånger minus blir plus.` },
      { value: q(sq + b * x), text: `\\(${b} \\cdot (${x}) = ${b * x}\\), och minus \\(${texPar(b * x)}\\) är plus ${-b * x}.` },
    ],
  });
}

export const varde = {
  id: 'varde',
  name: 'Värdet av ett uttryck',
  generate(rng, variant) {
    if (variant === 0) return valueTwo(rng);
    if (variant === 1) return valueNegative(rng);
    return valuePower(rng);
  },
};

// ---------------------------------------------------------------- Teckna uttryck

const TECKNA = 'Teckna ett uttryck för det nya talet.';

function oneOperation(rng) {
  const kind = pick(rng, ['+', '-', '*', 'half', '/']);
  const n = randInt(rng, 3, 9);
  const forms = {
    '+': [`Ett tal \\(x\\) ökas med ${n}. ${TECKNA}`, `x+${n}`, [['+', n]], 'Ökas med betyder plus.',
      [{ expr: `${n}x`, text: `\\(${n}x\\) betyder \\(${n}\\) gånger så stort. Ökas med ${n} betyder plus ${n}: \\(x + ${n}\\).` }]],
    '-': [`Ett tal \\(x\\) minskas med ${n}. ${TECKNA}`, `x-${n}`, [['-', n]], 'Minskas med betyder minus, och det är \\(x\\) som minskas.',
      [{ expr: `${n}-x`, text: `Det är \\(x\\) som minskas, så \\(x\\) står först: \\(x - ${n}\\).` }]],
    '*': [`Ett tal \\(x\\) blir ${n} gånger så stort. ${TECKNA}`, `${n}x`, [['*', n]], `${n} gånger så stort betyder gånger ${n}.`,
      [{ expr: `x+${n}`, text: `Gånger så stort betyder gånger, inte plus: \\(${n} \\cdot x = ${n}x\\).` }]],
    half: ['Teckna ett uttryck för hälften av ett tal \\(x\\).', 'x/2', [['/', 2]], 'Hälften av betyder delat med 2.',
      [{ expr: '2x', text: 'Hälften av betyder delat med 2, inte gånger 2: \\(\\dfrac{x}{2}\\).' }, { expr: 'x-2', text: 'Hälften av betyder delat med 2: \\(\\dfrac{x}{2}\\).' }]],
    '/': [`Ett tal \\(x\\) delas med ${n}. ${TECKNA}`, `x/${n}`, [['/', n]], 'Delas med betyder delat med, och det är \\(x\\) som delas.',
      [{ expr: `${n}/x`, text: `Det är \\(x\\) som delas med ${n}: \\(\\dfrac{x}{${n}}\\).` }]],
  };
  const [prompt, accept, ops, why, mistakes] = forms[kind];
  return expressionProblem({
    prompt,
    accept: [accept],
    mode: 'equivalent',
    variables: 'x',
    data: { ops },
    solution: [why],
    mistakes,
  });
}

// Två räkneoperationer där ordningen avgör: ibland ska parentesen stå med och ibland inte.
function twoOperations(rng) {
  const plus = rng() < 0.5;
  const sign = plus ? '+' : '-';
  const verb = plus ? 'ökas' : 'minskas';
  const n = randInt(rng, 2, 9);
  let m;
  do m = randInt(rng, 2, 9); while (m === n);
  if (rng() < 0.5) {
    return expressionProblem({
      prompt: `Ett tal \\(x\\) multipliceras med ${m}, och sedan ${verb} resultatet med ${n}. Teckna ett uttryck.`,
      accept: [`${m}x${sign}${n}`],
      mode: 'equivalent',
      variables: 'x',
      data: { ops: [['*', m], [sign, n]] },
      solution: [`Först gånger ${m}: \\(${m}x\\). Sedan ${plus ? 'plus' : 'minus'} ${n}: \\(${m}x ${sign} ${n}\\).`, 'Talet multipliceras först, så det behövs ingen parentes.'],
      mistakes: [{ expr: `${m}(x${sign}${n})`, text: `Här multipliceras talet först och ${plus ? 'ökas' : 'minskas'} sedan, så det behövs ingen parentes: \\(${m}x ${sign} ${n}\\).` }],
    });
  }
  return expressionProblem({
    prompt: `Ett tal \\(x\\) ${verb} med ${n}, och sedan multipliceras resultatet med ${m}. Teckna ett uttryck.`,
    accept: [`${m}(x${sign}${n})`],
    mode: 'equivalent',
    variables: 'x',
    data: { ops: [[sign, n], ['*', m]] },
    solution: [`Först ${plus ? 'plus' : 'minus'} ${n}: \\(x ${sign} ${n}\\). Hela resultatet multipliceras med ${m}, så det behövs en parentes: \\(${m}(x ${sign} ${n})\\).`],
    mistakes: [{ expr: `${m}x${sign}${n}`, text: `I \\(${m}x ${sign} ${n}\\) är det bara \\(x\\) som multipliceras. Hela resultatet ska multipliceras, så \\(x ${sign} ${n}\\) behöver en parentes.` }],
  });
}

const NAMES = [['Lisa', 'Omar'], ['Elsa', 'Ali'], ['Maja', 'Hugo'], ['Sara', 'Noah'], ['Fatima', 'Leo']];
const THINGS = [['En penna', 'pennor'], ['En glass', 'glassar'], ['Ett äpple', 'äpplen'], ['En bulle', 'bullar']];

function story(rng) {
  const n = randInt(rng, 2, 9);
  const kind = pick(rng, ['age', 'change', 'perimeter']);
  if (kind === 'age') {
    const [a, b] = pick(rng, NAMES);
    return expressionProblem({
      prompt: `${a} är \\(x\\) år. ${b} är ${n} år äldre än ${a}. Teckna ett uttryck för summan av deras åldrar.`,
      accept: [`2x+${n}`],
      mode: 'equivalent',
      variables: 'x',
      data: { expr: `x+(x+${n})`, story: true },
      solution: [`${b} är \\(x + ${n}\\) år.`, `Summan: \\(x + (x + ${n}) = 2x + ${n}\\)`],
      mistakes: [
        { expr: `x+${n}`, text: `\\(x + ${n}\\) är ${b}s ålder. Summan är ${a}s ålder plus ${b}s: \\(x + (x + ${n})\\).` },
        { expr: `x+${n}x`, text: `${b} är ${n} år äldre, inte ${n} gånger så gammal: ${b} är \\(x + ${n}\\) år.` },
      ],
    });
  }
  if (kind === 'change') {
    const [thing, many] = pick(rng, THINGS);
    const note = pick(rng, [50, 100, 200]);
    const [a] = pick(rng, NAMES);
    return expressionProblem({
      prompt: `${thing} kostar \\(x\\) kr. ${a} köper ${n} ${many} och betalar med ${note} kr. Teckna ett uttryck för hur mycket ${a} får tillbaka.`,
      accept: [`${note}-${n}x`],
      mode: 'equivalent',
      variables: 'x',
      data: { expr: `${note}-${n}x`, story: true },
      solution: [`${n} ${many} kostar \\(${n}x\\) kr.`, `Det som blir kvar av ${note} kr: \\(${note} - ${n}x\\)`],
      mistakes: [
        { expr: `${n}x-${note}`, text: `${a} får tillbaka det som blir kvar av ${note} kr, så ${note} står först: \\(${note} - ${n}x\\).` },
        { expr: `${note}-x`, text: `${a} köper ${n} ${many}, och de kostar \\(${n}x\\) kr tillsammans.` },
      ],
    });
  }
  return expressionProblem({
    prompt: `En rektangel är \\(x\\) cm bred och ${n} cm längre än den är bred. Teckna ett uttryck för rektangelns omkrets.`,
    accept: [`4x+${2 * n}`],
    mode: 'equivalent',
    variables: 'x',
    data: { expr: `2x+2(x+${n})`, story: true },
    solution: [`Längden är \\(x + ${n}\\) cm.`, `Omkretsen är alla fyra sidorna: \\(x + x + (x + ${n}) + (x + ${n}) = 4x + ${2 * n}\\)`],
    mistakes: [
      { expr: `x+(x+${n})`, text: `Det är bara två av sidorna. En rektangel har fyra sidor: två är \\(x\\) och två är \\(x + ${n}\\).` },
      { expr: `x(x+${n})`, text: `\\(x(x + ${n})\\) är rektangelns area. Omkretsen är sidorna lagda efter varandra.` },
    ],
  });
}

export const tecknaUttryck = {
  id: 'teckna-uttryck',
  name: 'Teckna uttryck',
  generate(rng, variant) {
    if (variant === 0) return oneOperation(rng);
    if (variant === 1) return twoOperations(rng);
    return story(rng);
  },
};

// ---------------------------------------------------------------- Samla termer

const SAME = 'Samla termer av samma slag. Termer med olika bokstäver, eller med olika potenser, är olika slags termer.';

// Termerna [koefficient, monom] som uppgift: TeX och ASCII i den ordning de står.
const taskTex = (terms) => terms.map(([c, m], i) => termTex(c, m, { first: i === 0 })).join(' ');
const taskAscii = (terms) => terms.map(([c, m], i) => termAscii(c, m, { first: i === 0 })).join('');
const one = (c, m) => termTex(c, m, { first: true });

function collect(terms, mistakes, extraSolution) {
  const p = P(...terms);
  return expressionProblem({
    prompt: `Förenkla \\(${taskTex(terms)}\\).`,
    accept: [polyAscii(p)],
    variables: [...new Set(terms.flatMap(([, m]) => m.match(/[a-z]/g)))].join(''),
    data: { expr: taskAscii(terms) },
    solution: [SAME, ...extraSolution],
    mistakes,
  });
}

function twoLetters(rng) {
  const [u, v] = pick(rng, [['x', 'y'], ['a', 'b']]);
  const p = randInt(rng, 3, 9);
  const r = randInt(rng, 1, p - 1);
  const s = randInt(rng, 1, 9);
  const t = randInt(rng, 1, 9);
  const terms = rng() < 0.5 ? [[p, u], [s, v], [-r, u], [t, v]] : [[s, v], [p, u], [t, v], [-r, u]];
  return collect(terms, [
    { expr: `${p - r + s + t}${u}${v}`, text: `\\(${u}\\)-termer och \\(${v}\\)-termer är olika slags termer och kan inte läggas ihop.` },
    { expr: `${p + r}${u}+${s + t}${v}`, text: `Minustecknet hör till termen efter: \\(${one(p, u)} - ${one(r, u)} = ${one(p - r, u)}\\).` },
  ], [`\\(${one(p, u)} - ${one(r, u)} = ${one(p - r, u)}\\) och \\(${one(s, v)} + ${one(t, v)} = ${one(s + t, v)}\\)`]);
}

function negativeResult(rng) {
  const [u, v] = pick(rng, [['x', 'y'], ['a', 'b']]);
  const p = randInt(rng, 2, 6);
  const r = randInt(rng, p + 1, p + 6);
  const s = randInt(rng, 5, 9);
  const t = randInt(rng, 1, s - 1);
  const terms = [[p, u], [s, v], [-r, u], [-t, v]];
  return collect(terms, [
    { expr: `${r - p}${u}+${s - t}${v}`, text: `\\(${one(p, u)} - ${one(r, u)}\\) blir negativt: du tar bort mer än du har. \\(${p} - ${r} = ${p - r}\\).` },
    { expr: `${p - r}${u}+${s + t}${v}`, text: `Minustecknet hör till termen efter: \\(${one(s, v)} - ${one(t, v)} = ${one(s - t, v)}\\).` },
  ], [`\\(${one(p, u)} - ${one(r, u)} = ${one(p - r, u)}\\) och \\(${one(s, v)} - ${one(t, v)} = ${one(s - t, v)}\\)`]);
}

function threeKinds(rng) {
  const a = randInt(rng, 3, 6);
  const c = randInt(rng, 1, a - 1);
  const b = randInt(rng, 2, 6);
  const e = randInt(rng, 1, b - 1);
  const d = randInt(rng, 2, 9);
  const terms = [[a, 'x^2'], [b, 'xy'], [-c, 'x^2'], [d, 'x'], [-e, 'xy']];
  return collect(terms, [
    { expr: `${a - c + d}x^2+${b - e}xy`, text: '\\(x^2\\) och \\(x\\) är olika slags termer och kan inte läggas ihop.' },
    { expr: `${a - c}x^2+${b - e + d}x`, text: '\\(xy\\) och \\(x\\) är olika slags termer och kan inte läggas ihop.' },
  ], [
    `\\(${one(a, 'x^2')} - ${one(c, 'x^2')} = ${one(a - c, 'x^2')}\\), \\(${one(b, 'xy')} - ${one(e, 'xy')} = ${one(b - e, 'xy')}\\), och \\(${one(d, 'x')}\\) står kvar.`,
  ]);
}

export const samlaTermer = {
  id: 'samla-termer',
  name: 'Samla termer',
  generate(rng, variant) {
    if (variant === 0) return twoLetters(rng);
    if (variant === 1) return negativeResult(rng);
    return threeKinds(rng);
  },
};
