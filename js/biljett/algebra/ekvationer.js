// Kategori 6, 7, 9 och 12 i biljetten Algebra: ekvationer med balansmetoden, teckna en ekvation ur en text,
// andragradsekvationer utan x-term (ingen pq-formel) och ekvationssystem med ersättningsmetoden. Lösningarna redovisar
// som checklistan på övningsproven: en ekvation per rad, samma sak i båda leden och prövning med VL och HL.

import { pick, randInt } from '../../representationer/random.js';
import { q } from '../numbers.js';
import { choiceProblem, equationProblem, numberProblem, rootsProblem, texPar, xyProblem } from './common.js';
import { termAscii, termTex } from './poly.js';

// a·v + b i den ordning det står, som TeX.
const lin = (a, v, b) => [termTex(a, v, { first: true }), ...(b === 0 ? [] : [termTex(b, '', { first: false })])].join(' ');
const step = (eq, op) => `\\(${eq}${op ? ` \\qquad |\\; ${op}` : ''}\\)`;
const minusOp = (n) => (n < 0 ? `+${-n}` : `-${n}`);

// ---------------------------------------------------------------- Ekvationer

function oneStep(rng) {
  const a = randInt(rng, 2, 9);
  const x = randInt(rng, 1, 12);
  const b = randInt(rng, 1, 20);
  const c = a * x + b;
  return numberProblem({
    prompt: `Lös ekvationen \\(${a}x + ${b} = ${c}\\).`,
    value: q(x),
    data: { equation: `${a}x+${b}=${c}` },
    solution: [
      step(`${a}x + ${b} = ${c}`, `-${b}`),
      step(`${a}x = ${c - b}`, `/\\,${a}`),
      step(`x = ${x}`),
      `Pröva: VL \\(= ${a} \\cdot ${x} + ${b} = ${c}\\) och HL \\(= ${c}\\). VL = HL.`,
    ],
    mistakes: (c + b) % a === 0 ? [{ value: q((c + b) / a), text: `För att få bort \\(+${b}\\) tar du bort ${b} i båda leden: \\(${a}x = ${c} - ${b}\\).` }] : [],
  });
}

// p + a·y = b·y + r, med obekanta i båda leden.
function bothSides(rng) {
  let a, b, y, r, p;
  do {
    a = randInt(rng, 1, 5);
    b = randInt(rng, a + 1, a + 6);
    y = randInt(rng, -4, 10);
    r = randInt(rng, 1, 20);
    p = (b - a) * y + r;
  } while (y === 0 || p < 1 || p === r);
  const d = b - a;
  const left = `${p} + ${termTex(a, 'y', { first: true })}`;
  const right = `${termTex(b, 'y', { first: true })} + ${r}`;
  return numberProblem({
    prompt: `Lös ekvationen \\(${left} = ${right}\\).`,
    value: q(y),
    data: { equation: `${p}+${termAscii(a, 'y', { first: true })}=${b}y+${r}` },
    solution: [
      step(`${left} = ${right}`, `-${termTex(a, 'y', { first: true })}`),
      step(`${p} = ${termTex(d, 'y', { first: true })} + ${r}`, `-${r}`),
      ...(d === 1 ? [step(`${p - r} = y`)] : [step(`${p - r} = ${d}y`, `/\\,${d}`), step(`${y} = y`)]),
      `Pröva: VL \\(= ${p} + ${a} \\cdot ${texPar(y)} = ${p + a * y}\\) och HL \\(= ${b} \\cdot ${texPar(y)} + ${r} = ${b * y + r}\\). VL = HL.`,
    ],
    mistakes: (p + r) % d === 0 ? [{ value: q((p + r) / d), text: `För att få bort \\(+${r}\\) från högra ledet tar du bort ${r} i båda leden: \\(${p} - ${r}\\).` }] : [],
  });
}

// s − a(z + b) = z − t, med minus framför en parentes.
function withBracket(rng) {
  let a, b, z, t, s;
  do {
    a = randInt(rng, 2, 5);
    b = randInt(rng, 1, 5);
    z = randInt(rng, -3, 10);
    t = randInt(rng, 1, 15);
    s = z - t + a * (z + b);
  } while (z === 0 || s < 1);
  const ab = a * b;
  const k = s - ab;
  const wrongK = s + ab;
  return numberProblem({
    prompt: `Lös ekvationen \\(${s} - ${a}(z + ${b}) = z - ${t}\\).`,
    value: q(z),
    data: { equation: `${s}-${a}(z+${b})=z-${t}` },
    solution: [
      `Multiplicera in \\(-${a}\\): minustecknet byter tecken på båda termerna i parentesen.`,
      step(`${s} - ${a}z - ${ab} = z - ${t}`),
      step(`${k} - ${a}z = z - ${t}`, `+${a}z`),
      step(`${k} = ${a + 1}z - ${t}`, `+${t}`),
      step(`${k + t} = ${a + 1}z`, `/\\,${a + 1}`),
      step(`${z} = z`),
      `Pröva: VL \\(= ${s} - ${a}(${z} + ${b}) = ${s - a * (z + b)}\\) och HL \\(= ${z} - ${t} = ${z - t}\\). VL = HL.`,
    ],
    mistakes: (wrongK + t) % (a + 1) === 0 ? [{ value: q((wrongK + t) / (a + 1)), text: `Minustecknet framför parentesen gäller båda termerna: \\(-${a}(z + ${b}) = -${a}z - ${ab}\\).` }] : [],
  });
}

export const ekvationer = {
  id: 'ekvationer',
  name: 'Ekvationer',
  generate(rng, variant) {
    if (variant === 0) return oneStep(rng);
    if (variant === 1) return bothSides(rng);
    return withBracket(rng);
  },
};

// ---------------------------------------------------------------- Teckna ekvation

const ONLY = 'Du behöver inte lösa den.';
const WORDS = ['', '', 'Två', 'Tre', 'Fyra', 'Fem', 'Sex', 'Sju', 'Åtta', 'Nio'];

function riddle(rng) {
  const n = randInt(rng, 2, 9);
  const x = randInt(rng, 2, 15);
  const plus = rng() < 0.6;
  const b = plus ? randInt(rng, 1, 20) : randInt(rng, 1, n * x - 1);
  const c = plus ? n * x + b : n * x - b;
  const s = plus ? '+' : '-';
  return equationProblem({
    prompt: `${WORDS[n]} gånger ett tal ${plus ? 'plus' : 'minus'} ${b} är ${c}. Kalla talet \\(x\\) och skriv en ekvation. ${ONLY}`,
    sides: [`${n}x${s}${b}`, String(c)],
    root: x,
    data: { story: true },
    solution: [`${WORDS[n]} gånger talet: \\(${n}x\\). ${plus ? 'Plus' : 'Minus'} ${b}: \\(${n}x ${s} ${b}\\). Det är ${c}:`, `\\(${n}x ${s} ${b} = ${c}\\)`],
    mistakes: [
      { equation: [`${n}(x${s}${b})`, String(c)], text: `Det är bara talet som multipliceras med ${n}, så det behövs ingen parentes: \\(${n}x ${s} ${b} = ${c}\\).` },
      { equation: [`x${s}${b}`, String(c)], text: `Talet multipliceras först med ${n}: \\(${n}x\\).` },
    ],
  });
}

const PAIRS = [['Lisa', 'Omar'], ['Elsa', 'Ali'], ['Maja', 'Hugo'], ['Sara', 'Noah'], ['Fatima', 'Leo']];
const ITEMS = [['en mössa', 'mössans', 'En tröja', 'tröjan'], ['en penna', 'pennans', 'Ett block', 'blocket'], ['en tallrik', 'tallrikens', 'En kastrull', 'kastrullen']];

function twoThings(rng) {
  if (rng() < 0.5) {
    const [a, b] = pick(rng, PAIRS);
    const n = randInt(rng, 2, 9);
    const x = randInt(rng, 5, 40);
    const sum = 2 * x + n;
    return equationProblem({
      prompt: `${b} är ${n} år äldre än ${a}. Tillsammans är de ${sum} år. Kalla ${a}s ålder \\(x\\) och skriv en ekvation. ${ONLY}`,
      sides: [`x+(x+${n})`, String(sum)],
      root: x,
      data: { story: true },
      solution: [`${a} är \\(x\\) år och ${b} \\(x + ${n}\\) år. Tillsammans:`, `\\(x + (x + ${n}) = ${sum}\\), alltså \\(2x + ${n} = ${sum}\\)`],
      mistakes: [
        { equation: [`x+${n}x`, String(sum)], text: `${b} är ${n} år äldre, inte ${n} gånger så gammal: ${b} är \\(x + ${n}\\) år.` },
        { equation: [`x+${n}`, String(sum)], text: `\\(x + ${n}\\) är bara ${b}s ålder. Tillsammans är det ${a}s ålder plus ${b}s: \\(x + (x + ${n})\\).` },
      ],
    });
  }
  const [cheap, cheapGen, Dear, dear] = pick(rng, ITEMS);
  const n = 10 * randInt(rng, 2, 10);
  const x = 10 * randInt(rng, 4, 20);
  const sum = 2 * x + n;
  return equationProblem({
    prompt: `${Dear} kostar ${n} kr mer än ${cheap}. Tillsammans kostar de ${sum} kr. Kalla ${cheapGen} pris \\(x\\) kr och skriv en ekvation. ${ONLY}`,
    sides: [`x+(x+${n})`, String(sum)],
    root: x,
    data: { story: true },
    solution: [`${Dear.replace(/^E[nt] /, '').replace(/^./, (c) => c.toUpperCase())} kostar \\(x + ${n}\\) kr. Tillsammans:`, `\\(x + (x + ${n}) = ${sum}\\), alltså \\(2x + ${n} = ${sum}\\)`],
    mistakes: [
      { equation: [`x+${n}`, String(sum)], text: `\\(x + ${n}\\) är bara priset för ${dear}. Tillsammans är det \\(x + (x + ${n})\\).` },
      { equation: [`x+${n}x`, String(sum)], text: `${Dear} kostar ${n} kr mer, inte ${n} gånger så mycket: \\(x + ${n}\\).` },
    ],
  });
}

function perimeter(rng) {
  const n = randInt(rng, 2, 9);
  const x = randInt(rng, 2, 20);
  const p = 4 * x + 2 * n;
  return equationProblem({
    prompt: `En rektangel är ${n} cm längre än den är bred. Omkretsen är ${p} cm. Kalla bredden \\(x\\) cm och skriv en ekvation. ${ONLY}`,
    sides: [`2x+2(x+${n})`, String(p)],
    root: x,
    data: { story: true },
    solution: [`Längden är \\(x + ${n}\\) cm. Omkretsen är alla fyra sidorna:`, `\\(2x + 2(x + ${n}) = ${p}\\), alltså \\(4x + ${2 * n} = ${p}\\)`],
    mistakes: [
      { equation: [`x+(x+${n})`, String(p)], text: `Det är bara två av sidorna. Omkretsen är alla fyra: \\(2x + 2(x + ${n})\\).` },
      { equation: [`x(x+${n})`, String(p)], text: `\\(x(x + ${n})\\) är arean. Omkretsen är sidorna lagda efter varandra: \\(2x + 2(x + ${n})\\).` },
    ],
  });
}

export const tecknaEkvation = {
  id: 'teckna-ekvation',
  name: 'Teckna ekvation',
  generate(rng, variant) {
    if (variant === 0) return riddle(rng);
    if (variant === 1) return twoThings(rng);
    return perimeter(rng);
  },
};

// ---------------------------------------------------------------- Andragradsekvationer

const TWO = (r) => `Både \\(${r}\\) och \\(-${r}\\) ger \\(${r * r}\\) i kvadrat, så ekvationen har två lösningar.`;
const bothRoots = (r) => [{ pair: [q(r), q(r)], text: `Ekvationen har två lösningar. ${TWO(r)}` }];

function squareOnly(rng) {
  const r = randInt(rng, 2, 12);
  return rootsProblem({
    prompt: `Lös ekvationen \\(x^2 = ${r * r}\\).`,
    r,
    data: { equation: `x^2=${r * r}` },
    solution: [step(`x^2 = ${r * r}`, '\\pm\\sqrt{\\phantom{x}}'), step(`x = \\pm ${r}`), TWO(r)],
    mistakes: bothRoots(r),
  });
}

function squareTimes(rng) {
  const a = randInt(rng, 2, 5);
  const r = randInt(rng, 2, 8);
  const plus = rng() < 0.5;
  const b = randInt(rng, 1, 20);
  const c = plus ? a * r * r + b : a * r * r - b;
  const s = plus ? '+' : '-';
  return rootsProblem({
    prompt: `Lös ekvationen \\(${a}x^2 ${s} ${b} = ${c}\\).`,
    r,
    data: { equation: `${a}x^2${s}${b}=${c}` },
    solution: [
      step(`${a}x^2 ${s} ${b} = ${c}`, plus ? `-${b}` : `+${b}`),
      step(`${a}x^2 = ${a * r * r}`, `/\\,${a}`),
      step(`x^2 = ${r * r}`, '\\pm\\sqrt{\\phantom{x}}'),
      step(`x = \\pm ${r}`),
      TWO(r),
    ],
    mistakes: bothRoots(r),
  });
}

function squareOver(rng) {
  const a = randInt(rng, 2, 5);
  const r = pick(rng, [2, 3, 4, 5, 6, 7, 8, 9, 10, 12].filter((n) => (n * n) % a === 0));
  const b = randInt(rng, 1, 12);
  const c = (r * r) / a + b;
  return rootsProblem({
    prompt: `Lös ekvationen \\(\\dfrac{x^2}{${a}} + ${b} = ${c}\\).`,
    r,
    data: { equation: `x^2/${a}+${b}=${c}` },
    solution: [
      step(`\\dfrac{x^2}{${a}} + ${b} = ${c}`, `-${b}`),
      step(`\\dfrac{x^2}{${a}} = ${c - b}`, `\\cdot ${a}`),
      step(`x^2 = ${r * r}`, '\\pm\\sqrt{\\phantom{x}}'),
      step(`x = \\pm ${r}`),
      TWO(r),
    ],
    mistakes: bothRoots(r),
  });
}

export const andragrad = {
  id: 'andragrad',
  name: 'Andragradsekvationer',
  generate(rng, variant) {
    if (variant === 0) return squareOnly(rng);
    if (variant === 1) return squareTimes(rng);
    return squareOver(rng);
  },
};

// ---------------------------------------------------------------- Ekvationssystem

const cases = (a, b) => `\\begin{cases} ${a} \\\\ ${b} \\end{cases}`;
const swapped = (x, y) => (x === y ? [] : [{ xy: [q(y), q(x)], text: `Du bytte plats på \\(x\\) och \\(y\\): \\(x = ${x}\\) och \\(y = ${y}\\).` }]);

// y = x + a och b·x + y = c.
function systemSolved(rng) {
  const x = randInt(rng, -3, 6);
  const a = randInt(rng, 1, 6);
  const y = x + a;
  const b = randInt(rng, 2, 5);
  const c = b * x + y;
  const eq1 = `y = x + ${a}`;
  const eq2 = `${b}x + y = ${c}`;
  return {
    data: { equations: [`y=x+${a}`, `${b}x+y=${c}`] },
    tex: cases(eq1, eq2),
    x,
    y,
    check: [`${texPar(y)} = ${texPar(x)} + ${a}`, `${b} \\cdot ${texPar(x)} + ${texPar(y)} = ${c}`],
    solution: [
      `\\(y\\) är redan utlöst. Ersätt \\(y\\) med \\(x + ${a}\\) i den andra ekvationen:`,
      step(`${b}x + (x + ${a}) = ${c}`),
      step(`${b + 1}x + ${a} = ${c}`, `-${a}`),
      step(`${b + 1}x = ${c - a}`, `/\\,${b + 1}`),
      step(`x = ${x}`),
      `\\(y = ${texPar(x)} + ${a} = ${y}\\)`,
    ],
  };
}

// b·y − c·x = d och y − x = a: lös ut y ur den andra först.
function systemSolveFirst(rng) {
  const x = randInt(rng, -3, 6);
  const a = randInt(rng, 1, 6);
  const y = x + a;
  const b = randInt(rng, 2, 3);
  let c;
  do c = randInt(rng, 1, 5); while (c === b);
  const d = b * y - c * x;
  const eq1 = `${b}y - ${termTex(c, 'x', { first: true })} = ${d}`;
  const eq2 = `y - x = ${a}`;
  const k = b - c;
  return {
    data: { equations: [`${b}y-${termAscii(c, 'x', { first: true })}=${d}`, `y-x=${a}`] },
    tex: cases(eq1, eq2),
    x,
    y,
    check: [`${b} \\cdot ${texPar(y)} - ${c} \\cdot ${texPar(x)} = ${d}`, `${texPar(y)} - ${texPar(x)} = ${a}`],
    solution: [
      `Lös ut \\(y\\) ur den andra ekvationen: \\(y = x + ${a}\\). Ersätt \\(y\\) i den första:`,
      step(`${b}(x + ${a}) - ${termTex(c, 'x', { first: true })} = ${d}`),
      step(`${lin(k, 'x', b * a)} = ${d}`, minusOp(b * a)),
      step(`${termTex(k, 'x', { first: true })} = ${d - b * a}`, `/\\,${texPar(k)}`),
      step(`x = ${x}`),
      `\\(y = ${texPar(x)} + ${a} = ${y}\\)`,
    ],
  };
}

const VERIFY = (s) => `Pröva i båda ekvationerna: \\(${s.check[0]}\\) och \\(${s.check[1]}\\).`;

function systemXy(s) {
  return xyProblem({
    prompt: `Lös ekvationssystemet \\(${s.tex}\\)`,
    x: s.x,
    y: s.y,
    data: s.data,
    solution: [...s.solution, VERIFY(s)],
    mistakes: swapped(s.x, s.y),
  });
}

// Är punkten en lösning? Hälften av gångerna ja, annars en punkt som bara stämmer i den ena ekvationen.
function systemCheck(rng) {
  const s = rng() < 0.5 ? systemSolved(rng) : systemSolveFirst(rng);
  const yes = rng() < 0.5;
  let px = s.x;
  let py = s.y;
  if (!yes) {
    // En annan punkt på linjen y = x + a, som båda systemen har: den stämmer i den ena ekvationen men inte i den andra.
    const k = pick(rng, [-2, -1, 1, 2]);
    px = s.x + k;
    py = s.y + k;
  }
  const options = [{ id: 'J', text: 'Ja' }, { id: 'N', text: 'Nej' }];
  return choiceProblem({
    prompt: `Är \\((${px}, ${py})\\) en lösning till ekvationssystemet \\(${s.tex}\\)?`,
    options,
    right: yes ? 'J' : 'N',
    data: { equations: s.data.equations, point: [px, py] },
    solution: [
      `Sätt in \\(x = ${px}\\) och \\(y = ${py}\\) i båda ekvationerna. Punkten är en lösning bara om båda stämmer.`,
      yes ? `Båda stämmer: \\(${s.check[0]}\\) och \\(${s.check[1]}\\). Svar: ja.` : `Systemets lösning är \\((${s.x}, ${s.y})\\), så \\((${px}, ${py})\\) stämmer i den ena ekvationen men inte i den andra. Svar: nej.`,
    ],
    mistakes: yes
      ? [{ choices: 'N', text: 'Sätt in talen i båda ekvationerna: båda stämmer, så punkten är en lösning.' }]
      : [{ choices: 'J', text: 'Punkten stämmer bara i den ena ekvationen. En lösning till ett ekvationssystem måste stämma i båda.' }],
  });
}

export const ekvationssystem = {
  id: 'ekvationssystem',
  name: 'Ekvationssystem',
  generate(rng, variant) {
    if (variant === 0) return systemXy(systemSolved(rng));
    if (variant === 1) return systemXy(systemSolveFirst(rng));
    return systemCheck(rng);
  },
};
