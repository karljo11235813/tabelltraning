// Hjälpare som kategorierna i biljetten Algebra delar: en fråga per svarstyp (se forms.js och algebra-forms.js).
// Vanliga fel som är likvärdiga med facit, eller dubbletter, tas bort, så att ett fel aldrig kan vara rätt svar.

import { parseAlgebra, isEquivalent } from '../../diagnoser/algebra.js';
import { checkAlgebra, typedToTex } from '../algebra-forms.js';
import { eq, q, tex } from '../numbers.js';

export { numberProblem } from '../tal/common.js';

const equivalent = (a, b) => {
  const x = parseAlgebra(a);
  const y = parseAlgebra(b);
  return x !== null && y !== null && isEquivalent(x, y);
};
const samePair = ([a, b], [c, d]) => (equivalent(a, c) && equivalent(b, d)) || (equivalent(a, d) && equivalent(b, c));

// Ett tal i TeX, med parentes när det är negativt: (−3).
export const texPar = (n) => (n < 0 ? `(${n})` : String(n));

export function expressionProblem({ prompt, accept, mode = 'simplified', variables, lead = '', formNote = '', data, solution, mistakes = [], solutionArrows = null }) {
  const kept = mistakes.filter((m, i) => !equivalent(m.expr, accept[0]) && mistakes.findIndex((x) => equivalent(x.expr, m.expr)) === i);
  return {
    kind: 'expression',
    mode,
    accept,
    variables,
    ...(lead ? { lead } : {}),
    ...(formNote ? { formNote } : {}),
    prompt,
    data,
    answer: `\\(${lead ? `${lead} ` : ''}${typedToTex(accept[0])}\\)`,
    solution,
    mistakes: kept,
    ...(solutionArrows ? { solutionArrows } : {}),
  };
}

// Ett vanligt fel i en ekvation får inte ha samma lösning som facit: då rättas det som en påbörjad lösning (fel form).
export function equationProblem({ prompt, sides, alternatives = [], variable = 'x', root, data, solution, mistakes = [] }) {
  const bare = { kind: 'equation', accept: [sides, ...alternatives], variable, root: q(root), mistakes: [] };
  const plainWrong = (m) => {
    const r = checkAlgebra(bare, { values: [m.equation.join('=')] });
    return r.complete && !r.correct && !r.wrongForm;
  };
  const kept = mistakes.filter((m, i) => plainWrong(m) && mistakes.findIndex((x) => samePair(x.equation, m.equation)) === i);
  return {
    kind: 'equation',
    accept: [sides, ...alternatives],
    variable,
    root: q(root),
    prompt,
    data,
    answer: `\\(${typedToTex(sides[0])} = ${typedToTex(sides[1])}\\)`,
    solution,
    mistakes: kept,
  };
}

const samePairQ = (a, b) => (eq(a[0], b[0]) && eq(a[1], b[1])) || (eq(a[0], b[1]) && eq(a[1], b[0]));

export function rootsProblem({ prompt, r, data, solution, mistakes = [] }) {
  const value = [q(r), q(-r)];
  return {
    kind: 'roots',
    answerValue: value,
    prompt,
    data,
    answer: `\\(x_1 = ${r}\\) och \\(x_2 = -${r}\\)`,
    solution,
    mistakes: mistakes.filter((m, i) => !samePairQ(m.pair, value) && mistakes.findIndex((x) => samePairQ(x.pair, m.pair)) === i),
  };
}

export function xyProblem({ prompt, x, y, data, solution, mistakes = [] }) {
  const value = [q(x), q(y)];
  const sameXy = (a, b) => eq(a[0], b[0]) && eq(a[1], b[1]);
  return {
    kind: 'xy',
    answerValue: value,
    prompt,
    data,
    answer: `\\(x = ${tex(value[0])}\\) och \\(y = ${tex(value[1])}\\)`,
    solution,
    mistakes: mistakes.filter((m, i) => !sameXy(m.xy, value) && mistakes.findIndex((z) => sameXy(z.xy, m.xy)) === i),
  };
}

export function choiceProblem({ prompt, options, right, data, solution, mistakes = [] }) {
  const shownOption = options.find((o) => o.id === right);
  return {
    kind: 'choices',
    answerValue: right,
    options,
    prompt,
    data,
    answer: shownOption.tex ? `${right}: \\(${shownOption.tex}\\)` : shownOption.text,
    solution,
    mistakes: mistakes.filter((m) => m.choices !== right),
  };
}
