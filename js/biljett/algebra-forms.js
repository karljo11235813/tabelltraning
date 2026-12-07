// Rättningen av uttryck och ekvationer i biljetten Algebra, med Diamants algebra.js (som inte ändras här). Eleven skriver
// på en rad, given.values[0].
//
//   expression  { mode: 'simplified' | 'equivalent', accept: [ascii, …], variables, lead?, mistakes: [{ expr, text }] }
//               'equivalent' (Teckna): rätt när svaret är lika med något i accept för alla värden. 'simplified'
//               (Förenkla): rätt när normalformen (canonicalKey) är densamma som för något i accept, och wrongForm när
//               svaret är likvärdigt med accept[0] men inte förenklat (2x + 5x, x · x, en parentes kvar).
//   equation    { accept: [[vänster, höger], …], variable, root: q, mistakes: [{ equation: [vänster, höger], text }] }
//               Rätt när leden, i någon ordning, är likvärdiga med ett par i accept. Bara lösningen (x = 11) är fel med
//               SOLUTION_ONLY. En annan ekvation med samma lösning (3x = 33) är rätt värde i fel form: uppgiften ber
//               bara om ekvationen som texten säger.
//
// Ett svar som inte går att läsa (en parentes som inte stängs, x^, inget eller två likhetstecken) räknas inte.

import { parseAlgebra, parseAlgebraReadings, isEquivalent, canonicalKey, evaluate, variablesOf } from '../diagnoser/algebra.js';
import { rat, Unsupported, isNone } from '../diagnoser/value.js';
import { surd, equals } from '../diagnoser/surd.js';

export const SOLUTION_ONLY = 'Det är lösningen. Uppgiften ber bara om ekvationen.';

const trim = (v) => String(v ?? '').trim();

// "a_n =", "an =" och "aₙ =" först i en formel. ("y =" tar algebra.js själv bort.)
export function stripLead(text) {
  return String(text ?? '').replace(/^\s*(?:a\s*_?\s*n|aₙ)\s*=\s*/i, '');
}

// [vänster, höger] eller null: precis ett likhetstecken och två led som inte är tomma.
export function splitEquation(text) {
  const parts = String(text ?? '').replace(/＝/g, '=').split('=');
  if (parts.length !== 2) return null;
  const [l, r] = parts.map((p) => p.trim());
  return l && r ? [l, r] : null;
}

const ALLOWED = /^[0-9a-zA-Z\s+\-−–*·×/()^,.=²³]*$/;

// Det eleven skriver som TeX för förhandsvisningen, eller null när texten har något annat tecken än de tillåtna (så
// att inget HTML eller TeX-kommando kan ritas).
export function typedToTex(text) {
  const s0 = String(text ?? '');
  if (!ALLOWED.test(s0)) return null;
  return s0
    .replace(/[−–]/g, '-')
    .replace(/²/g, '^{2}')
    .replace(/³/g, '^{3}')
    .replace(/\^\(([^()]*)\)/g, '^{$1}')
    .replace(/\^(-?\d+)/g, '^{$1}')
    .replace(/([a-zA-Z])(\d+)/g, '$1^{$2}')
    .replace(/(\d),(\d)/g, '$1{,}$2')
    .replace(/\s*[*·×]\s*/g, '\\cdot ');
}

const toSurd = (v) => surd(rat(v.num, v.den));
const plusOne = (v) => ({ num: v.num + v.den, den: v.den });

function valueAt(tree, env) {
  try {
    const v = evaluate(tree, env);
    return isNone(v) ? null : v;
  } catch (e) {
    if (e instanceof Unsupported) return null;
    throw e;
  }
}

const facitTrees = (texts) => texts.map(parseAlgebra).filter((t) => t !== null);
const anyEquivalent = (readings, text) => {
  const facit = parseAlgebra(text);
  return facit !== null && readings.some((r) => isEquivalent(r, facit));
};
const matchesPair = (left, right, [a, b]) => (anyEquivalent(left, a) && anyEquivalent(right, b)) || (anyEquivalent(left, b) && anyEquivalent(right, a));

// Svaret läst: { readings } för ett uttryck, { left, right } för en ekvation, eller null när det inte räknas.
function read(problem, given) {
  const raw = trim(given.values?.[0]);
  if (problem.kind === 'expression') {
    const text = stripLead(raw);
    if (text.trim() === '') return null;
    const readings = parseAlgebraReadings(text, problem.variables ?? null);
    return readings.length ? { readings } : null;
  }
  const sides = splitEquation(raw);
  if (!sides) return null;
  const vars = problem.variable ?? null;
  const left = parseAlgebraReadings(sides[0], vars);
  const right = parseAlgebraReadings(sides[1], vars);
  return left.length && right.length ? { left, right } : null;
}

// Ena ledet är variabeln ensam och det andra ett tal lika med lösningen.
function isSolutionOnly(problem, { left, right }) {
  const alone = (side) => side.some((t) => t.op === 'var' && t.name === problem.variable);
  const isRoot = (side) => side.some((t) => {
    if (variablesOf(t).length > 0) return false;
    const v = valueAt(t, {});
    return v !== null && equals(v, toSurd(problem.root));
  });
  return (alone(left) && isRoot(right)) || (alone(right) && isRoot(left));
}

function holdsAt(problem, { left, right }, value) {
  const env = { [problem.variable]: toSurd(value) };
  return left.some((l) => right.some((r) => {
    const a = valueAt(l, env);
    const b = valueAt(r, env);
    return a !== null && b !== null && equals(a, b);
  }));
}

function grade(problem, answer) {
  if (problem.kind === 'expression') {
    const { readings } = answer;
    const facits = facitTrees(problem.accept);
    if (problem.mode === 'equivalent') {
      return { correct: readings.some((r) => facits.some((f) => isEquivalent(r, f))), wrongForm: false };
    }
    const keys = new Set(facits.map(canonicalKey).filter((k) => k !== null));
    const correct = readings.some((r) => keys.has(canonicalKey(r)));
    return { correct, wrongForm: !correct && facits.length > 0 && readings.some((r) => isEquivalent(r, facits[0])) };
  }
  const correct = problem.accept.some((pair) => matchesPair(answer.left, answer.right, pair));
  if (correct) return { correct, wrongForm: false, solutionOnly: false };
  const solutionOnly = isSolutionOnly(problem, answer);
  const wrongForm = !solutionOnly && holdsAt(problem, answer, problem.root) && !holdsAt(problem, answer, plusOne(problem.root));
  return { correct, wrongForm, solutionOnly };
}

// { complete, correct, wrongForm }.
export function checkAlgebra(problem, given) {
  const answer = read(problem, given);
  if (!answer) return { complete: false, correct: false, wrongForm: false };
  const { correct, wrongForm } = grade(problem, answer);
  return { complete: true, correct, wrongForm };
}

// Texten för ett känt vanligt fel, eller null.
export function algebraMistake(problem, given) {
  const answer = read(problem, given);
  if (!answer) return null;
  const graded = grade(problem, answer);
  if (graded.correct) return null;
  if (problem.kind === 'equation') {
    if (graded.solutionOnly) return SOLUTION_ONLY;
    const found = (problem.mistakes ?? []).find((m) => m.equation && matchesPair(answer.left, answer.right, m.equation));
    return found ? found.text : null;
  }
  const found = (problem.mistakes ?? []).find((m) => m.expr && anyEquivalent(answer.readings, m.expr));
  return found ? found.text : null;
}

export const algebraText = (problem, given) => trim(given.values?.[0]);
