// Kategori 4, 5, 8 och 13 i biljetten Algebra: distributiva lagen som på arbetsbladet
// (matteprov/algebra/distributiva_lagen.html): multiplicera in, minus framför parentes, två parenteser med pilar och det
// farliga minustecknet framför en produkt. Alla svarar med ett förenklat uttryck. En parentes är en lista med termer
// [koefficient, monom] i den ordning de står.

import { pick, randInt } from '../../representationer/random.js';
import { expressionProblem } from './common.js';
import { P, addP, mulP, plainTerm, polyAscii, polyTex, scaleP, subP, termAscii, termTex } from './poly.js';

const SIMPLIFY = 'Förenkla';

const texOf = (terms) => terms.map(([c, m], i) => termTex(c, m, { first: i === 0 })).join(' ');
const asciiOf = (terms) => terms.map(([c, m], i) => termAscii(c, m, { first: i === 0 })).join('');
// Varje term för sig, utan + först, som testerna läser den ('x', '-2', '-4x').
const dataTerms = (terms) => terms.map(([c, m]) => termAscii(c, m, { first: true }));
const plainOf = (terms) => terms.map(([c, m], i) => plainTerm(c, m, { first: i === 0 }));
const polyOf = (terms) => P(...terms);
const one = (c, m) => termTex(c, m, { first: true });

// Ett polynom som fortsättning efter något: "+ 3x - 2" eller "- x^{2} + 5".
function continueTex(p) {
  const s = polyTex(p);
  return s.startsWith('-') ? `- ${s.slice(1)}` : `+ ${s}`;
}

// De fyra produkterna i pilarnas ordning, utan att samla dem: "x^{2} + 4x + 3x + 12".
function productsTex(left, right) {
  const terms = left.flatMap(([c1, m1]) => right.map(([c2, m2]) => [...mulP(P([c1, m1]), P([c2, m2]))][0]));
  return terms.map(([m, c], i) => termTex(c, m, { first: i === 0 })).join(' ');
}

const ascii = (p) => polyAscii(p);

// ---------------------------------------------------------------- Multiplicera in

const EACH = (f) => `Multiplicera \\(${f}\\) med varje term i parentesen.`;

function inSimple(rng) {
  const u = pick(rng, ['x', 'a', 'y']);
  const n = randInt(rng, 2, 9);
  const a = randInt(rng, 1, 9);
  const b = pick(rng, [-1, 1]) * randInt(rng, 1, 9);
  const inside = [[a, u], [b, '']];
  const result = scaleP(polyOf(inside), n);
  return expressionProblem({
    prompt: `Skriv utan parentes: \\(${n}(${texOf(inside)})\\)`,
    accept: [ascii(result)],
    variables: u,
    data: { expr: `${n}(${asciiOf(inside)})` },
    solution: [EACH(n), `\\(${n} \\cdot ${one(a, u)} ${b < 0 ? '-' : '+'} ${n} \\cdot ${Math.abs(b)} = ${polyTex(result)}\\)`],
    mistakes: [{ expr: asciiOf([[n * a, u], [b, '']]), text: `Också \\(${Math.abs(b)}\\) ska multipliceras med ${n}: \\(${n} \\cdot ${Math.abs(b)} = ${n * Math.abs(b)}\\).` }],
  });
}

function inX(rng) {
  const k = randInt(rng, 2, 5);
  const b = pick(rng, [-1, 1]) * randInt(rng, 2, 9);
  const inside = [[1, 'x'], [b, '']];
  const result = mulP(P([k, 'x']), polyOf(inside));
  const s = b < 0 ? '-' : '+';
  return expressionProblem({
    prompt: `Skriv utan parentes: \\(${k}x(${texOf(inside)})\\)`,
    accept: [ascii(result)],
    variables: 'x',
    data: { expr: `${k}x(${asciiOf(inside)})` },
    solution: [EACH(`${k}x`), `\\(${k}x \\cdot x ${s} ${k}x \\cdot ${Math.abs(b)} = ${polyTex(result)}\\)`, `\\(x \\cdot x = x^2\\)`],
    mistakes: [
      { expr: `${k}x^2${s}${Math.abs(b)}`, text: `Båda termerna i parentesen ska multipliceras med \\(${k}x\\), också \\(${Math.abs(b)}\\): \\(${k}x \\cdot ${Math.abs(b)} = ${k * Math.abs(b)}x\\).` },
      { expr: `${2 * k}x${s}${k * Math.abs(b)}x`, text: '\\(x \\cdot x = x^2\\), inte \\(2x\\). \\(x + x = 2x\\) är addition.' },
    ],
  });
}

function inNegative(rng) {
  if (rng() < 0.5) {
    const [u, v] = pick(rng, [['a', 'b'], ['x', 'y']]);
    const n = randInt(rng, 2, 6);
    const m = randInt(rng, 2, 9);
    const inside = [[1, u], [-m, v]];
    const result = scaleP(polyOf(inside), -n);
    return expressionProblem({
      prompt: `Skriv utan parentes: \\(-${n}(${texOf(inside)})\\)`,
      accept: [ascii(result)],
      variables: `${u}${v}`,
      data: { expr: `-${n}(${asciiOf(inside)})` },
      solution: [EACH(`-${n}`), `\\((-${n}) \\cdot ${u} + (-${n}) \\cdot (-${m}${v}) = ${polyTex(result)}\\)`, 'Minus gånger minus blir plus.'],
      mistakes: [
        { expr: `-${n}${u}-${n * m}${v}`, text: `Minus gånger minus blir plus: \\((-${n}) \\cdot (-${m}${v}) = +${n * m}${v}\\).` },
        { expr: `-${n}${u}-${m}${v}`, text: `Också \\(-${m}${v}\\) ska multipliceras med \\(-${n}\\).` },
      ],
    });
  }
  const k = randInt(rng, 2, 5);
  const b = randInt(rng, 2, 9);
  const inside = [[1, 'y'], [-b, '']];
  const result = mulP(P([-k, 'y']), polyOf(inside));
  return expressionProblem({
    prompt: `Skriv utan parentes: \\(-${k}y(${texOf(inside)})\\)`,
    accept: [ascii(result)],
    variables: 'y',
    data: { expr: `-${k}y(${asciiOf(inside)})` },
    solution: [EACH(`-${k}y`), `\\((-${k}y) \\cdot y + (-${k}y) \\cdot (-${b}) = ${polyTex(result)}\\)`, 'Minus gånger minus blir plus.'],
    mistakes: [
      { expr: `-${k}y^2-${k * b}y`, text: `Minus gånger minus blir plus: \\((-${k}y) \\cdot (-${b}) = +${k * b}y\\).` },
      { expr: `-${k}y^2-${b}`, text: `Också \\(-${b}\\) ska multipliceras med \\(-${k}y\\).` },
    ],
  });
}

export const multipliceraIn = {
  id: 'multiplicera-in',
  name: 'Multiplicera in',
  generate(rng, variant) {
    if (variant === 0) return inSimple(rng);
    if (variant === 1) return inX(rng);
    return inNegative(rng);
  },
};

// ---------------------------------------------------------------- Minus framför parentes

const MINUS = 'Minustecknet framför parentesen byter tecken på alla termer inuti.';

// before − factor · (inside), där before är [[koefficient, monom], …].
function minusProblem({ before, factor, inside, letters, extra }) {
  const result = subP(polyOf(before), scaleP(polyOf(inside), factor));
  const f = factor === 1 ? '' : String(factor);
  const onlyFirst = addP(subP(polyOf(before), scaleP(polyOf([inside[0]]), factor)), scaleP(polyOf(inside.slice(1)), factor));
  const opened = scaleP(polyOf(inside), -factor);
  return expressionProblem({
    prompt: `${SIMPLIFY} \\(${texOf(before)} - ${f}(${texOf(inside)})\\)`,
    accept: [ascii(result)],
    variables: letters,
    data: { expr: `${asciiOf(before)}-${f}(${asciiOf(inside)})`, before: asciiOf(before), factor, inside: dataTerms(inside) },
    solution: [
      factor === 1 ? MINUS : `Multiplicera in \\(-${factor}\\): ${MINUS.toLowerCase()}`,
      `\\(${texOf(before)} ${continueTex(opened)}\\)`,
      `\\(= ${polyTex(result)}\\)`,
    ],
    mistakes: [
      { expr: ascii(onlyFirst), text: `${MINUS} Också \\(${one(inside[1][0], inside[1][1])}\\) byter tecken.` },
      ...(extra ?? []),
    ],
  });
}

function minusOne(rng) {
  const [u, v] = pick(rng, [['x', 'y'], ['a', 'b']]);
  const a = randInt(rng, 5, 9);
  const b = randInt(rng, 1, a - 1);
  const c = pick(rng, [-1, 1]) * randInt(rng, 1, 9);
  return minusProblem({ before: [[a, u]], factor: 1, inside: [[b, u], [c, v]], letters: `${u}${v}` });
}

function minusFactor(rng) {
  const n = randInt(rng, 2, 6);
  const b = randInt(rng, 1, 4);
  let a;
  do a = randInt(rng, 3, 20); while (a === n * b);
  const c = pick(rng, [-1, 1]) * randInt(rng, 2, 9);
  const forgot = subP(P([a, 'y']), P([n * b, 'y'], [c, '']));
  return minusProblem({
    before: [[a, 'y']], factor: n, inside: [[b, 'y'], [c, '']], letters: 'y',
    extra: [{ expr: ascii(forgot), text: `Också \\(${Math.abs(c)}\\) ska multipliceras med ${n}.` }],
  });
}

function minusTwoProducts(rng) {
  const a = randInt(rng, 2, 5);
  let c;
  do c = randInt(rng, 1, 5); while (c === a);
  const b = pick(rng, [-1, 1]) * randInt(rng, 1, 5);
  const d = pick(rng, [-1, 1]) * randInt(rng, 1, 5);
  const first = mulP(P([a, 'x']), P([1, 'x'], [b, '']));
  const second = mulP(P([c, 'x']), P([1, 'x'], [d, '']));
  const result = subP(first, second);
  const onlyFirst = addP(subP(first, P([c, 'x^2'])), P([c * d, 'x']));
  const tex = `${a}x(${texOf([[1, 'x'], [b, '']])}) - ${c === 1 ? '' : c}x(${texOf([[1, 'x'], [d, '']])})`;
  return expressionProblem({
    prompt: `${SIMPLIFY} \\(${tex}\\)`,
    accept: [ascii(result)],
    variables: 'x',
    data: { expr: `${a}x(${asciiOf([[1, 'x'], [b, '']])})-${c === 1 ? '' : c}x(${asciiOf([[1, 'x'], [d, '']])})` },
    solution: [
      `Multiplicera in \\(${a}x\\) och \\(-${one(c, 'x')}\\). ${MINUS}`,
      `\\(${polyTex(first)} ${continueTex(scaleP(second, -1))}\\)`,
      `\\(= ${polyTex(result)}\\)`,
    ],
    mistakes: [{ expr: ascii(onlyFirst), text: `Hela \\(-${one(c, 'x')}\\) multipliceras med båda termerna: \\(-${one(c, 'x')} \\cdot ${d < 0 ? `(${d})` : d} = ${one(-c * d, 'x')}\\).` }],
  });
}

export const minusParentes = {
  id: 'minus-parentes',
  name: 'Minus framför parentes',
  generate(rng, variant) {
    if (variant === 0) return minusOne(rng);
    if (variant === 1) return minusFactor(rng);
    return minusTwoProducts(rng);
  },
};

// ---------------------------------------------------------------- Två parenteser

const ARROWS = 'Multiplicera varje term i den första parentesen med varje term i den andra, som pilarna visar. Samla sedan termer av samma slag.';

function bracketsProblem({ before = null, left, right, prompt, exprText, mistakes }) {
  const product = mulP(polyOf(left), polyOf(right));
  const result = before === null ? product : addP(P([before, '']), product);
  return expressionProblem({
    prompt,
    accept: [ascii(result)],
    variables: 'x',
    data: { expr: exprText },
    solution: [ARROWS, `\\(${before === null ? '' : `${before} + `}${productsTex(left, right)}\\)`, `\\(= ${polyTex(result)}\\)`],
    mistakes,
    solutionArrows: { left: plainOf(left), right: plainOf(right) },
  });
}

function bracketsPlus(rng) {
  const a = randInt(rng, 1, 9);
  let b;
  do b = randInt(rng, 1, 9); while (b === a); // lika tal är en kvadrat, variant 2
  const left = [[1, 'x'], [a, '']];
  const right = [[1, 'x'], [b, '']];
  return bracketsProblem({
    left, right,
    prompt: `${SIMPLIFY} \\((${texOf(left)})(${texOf(right)})\\)`,
    exprText: `(${asciiOf(left)})(${asciiOf(right)})`,
    mistakes: [
      { expr: `x^2+${a * b}`, text: 'Varje term ska multipliceras med varje term: det blir fyra produkter, också \\(x\\) gånger talen.' },
      { expr: `${2 + a + b}x+${a * b}`, text: '\\(x \\cdot x = x^2\\), inte \\(2x\\).' },
    ],
  });
}

function bracketsMinus(rng) {
  const c = randInt(rng, 2, 15);
  const a = randInt(rng, 1, 9);
  const b = randInt(rng, 1, 9);
  const left = [[1, 'x'], [-a, '']];
  const right = [[1, 'x'], [-b, '']];
  return bracketsProblem({
    before: c, left, right,
    prompt: `${SIMPLIFY} \\(${c} + (${texOf(left)})(${texOf(right)})\\)`,
    exprText: `${c}+(${asciiOf(left)})(${asciiOf(right)})`,
    mistakes: [
      { expr: ascii(addP(P([1, 'x^2'], [-(a + b), 'x']), P([c - a * b, '']))), text: `Minus gånger minus blir plus: \\((-${a}) \\cdot (-${b}) = +${a * b}\\).` },
      { expr: ascii(P([1, 'x^2'], [c + a * b, ''])), text: 'Varje term ska multipliceras med varje term: det blir fyra produkter, också \\(x\\) gånger talen.' },
    ],
  });
}

function bracketsSquare(rng) {
  const a = pick(rng, [-1, 1]) * randInt(rng, 2, 9);
  const left = [[1, 'x'], [a, '']];
  return bracketsProblem({
    left, right: left,
    prompt: `${SIMPLIFY} \\((${texOf(left)})^2\\)`,
    exprText: `(${asciiOf(left)})^2`,
    mistakes: [
      { expr: `x^2+${a * a}`, text: `En kvadrat är två lika parenteser: \\((${texOf(left)})^2 = (${texOf(left)})(${texOf(left)})\\), som ger fyra produkter och en mittenterm.` },
      { expr: `x^2-${a * a}`, text: `En kvadrat är två lika parenteser: \\((${texOf(left)})(${texOf(left)})\\). \\(${a} \\cdot ${a < 0 ? `(${a})` : a} = ${a * a}\\), och mittentermen fattas.` },
    ],
  });
}

export const tvaParenteser = {
  id: 'tva-parenteser',
  name: 'Två parenteser',
  generate(rng, variant) {
    if (variant === 0) return bracketsPlus(rng);
    if (variant === 1) return bracketsMinus(rng);
    return bracketsSquare(rng);
  },
};

// ---------------------------------------------------------------- Farligt minustecken

const DANGER = 'Skriv av minustecknet och sätt produkten i en egen parentes. Multiplicera, och byt sedan tecken på alla termer i parentesen.';

// before − (left)(right). beforeTerms är before utan parentes (för lösningen), beforeTex och beforeAscii som det står.
function dangerProblem({ beforePoly, beforeTex, beforeAscii, left, right }) {
  const product = mulP(polyOf(left), polyOf(right));
  const result = subP(beforePoly, product);
  const firstOnly = left.flatMap(([c1, m1], i) => right.map(([c2, m2], j) => {
    const term = mulP(P([c1, m1]), P([c2, m2]));
    return i === 0 && j === 0 ? scaleP(term, -1) : term;
  })).reduce(addP, beforePoly);
  const forgot = addP(beforePoly, product);
  const expanded = polyTex(beforePoly);
  return expressionProblem({
    prompt: `${SIMPLIFY} \\(${beforeTex} - (${texOf(left)})(${texOf(right)})\\)`,
    accept: [ascii(result)],
    variables: 'x',
    data: { expr: `${beforeAscii}-(${asciiOf(left)})(${asciiOf(right)})`, before: beforeAscii, left: dataTerms(left), right: dataTerms(right) },
    solution: [
      DANGER,
      `\\((${texOf(left)})(${texOf(right)}) = ${productsTex(left, right)} = ${polyTex(product)}\\)`,
      `\\(${expanded} - (${polyTex(product)}) = ${expanded} ${continueTex(scaleP(product, -1))}\\)`,
      `\\(= ${polyTex(result)}\\)`,
    ],
    mistakes: [
      { expr: ascii(firstOnly), text: 'Minustecknet gäller hela produkten. Sätt produkten i en egen parentes och byt tecken på alla termer i den, inte bara på den första.' },
      { expr: ascii(forgot), text: 'Minustecknet framför produkten försvann. Sätt produkten i en egen parentes och byt tecken på alla termer i den.' },
    ],
    solutionArrows: { left: plainOf(left), right: plainOf(right) },
  });
}

function dangerNumber(rng) {
  const c = randInt(rng, 10, 30);
  const a = randInt(rng, 1, 6);
  let b;
  do b = randInt(rng, 1, 6); while (b === a);
  return dangerProblem({ beforePoly: P([c, '']), beforeTex: String(c), beforeAscii: String(c), left: [[1, 'x'], [a, '']], right: [[1, 'x'], [b, '']] });
}

function dangerSquare(rng) {
  const b = randInt(rng, 1, 5);
  const c = randInt(rng, 2, 5);
  const d = randInt(rng, 2, 6);
  const e = randInt(rng, 2, 5);
  let a;
  do a = randInt(rng, 2, 9); while (a === c * e);
  return dangerProblem({ beforePoly: P([a, 'x^2']), beforeTex: `${a}x^{2}`, beforeAscii: `${a}x^2`, left: [[b, ''], [-c, 'x']], right: [[d, ''], [-e, 'x']] });
}

function dangerTwoProducts(rng) {
  const a = randInt(rng, 1, 5);
  const b = randInt(rng, 1, 5);
  const c = randInt(rng, 2, 6);
  const d = randInt(rng, 2, 5);
  const inside = [[1, 'x'], [a, '']];
  return dangerProblem({
    beforePoly: mulP(P([1, 'x']), polyOf(inside)),
    beforeTex: `x(${texOf(inside)})`,
    beforeAscii: `x(${asciiOf(inside)})`,
    left: [[1, 'x'], [-b, '']],
    right: [[c, ''], [-d, 'x']],
  });
}

export const farligtMinus = {
  id: 'farligt-minus',
  name: 'Farligt minustecken',
  generate(rng, variant) {
    if (variant === 0) return dangerNumber(rng);
    if (variant === 1) return dangerSquare(rng);
    return dangerTwoProducts(rng);
  },
};
