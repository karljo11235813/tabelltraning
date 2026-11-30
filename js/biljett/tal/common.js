// Hjälpare som kategorierna i Tal och räkning delar: tal som TeX och som text i ett uttryck, och en fråga med ett tal
// som svar.

import { dec, decimals, eq, isInt, q, tex, fmt } from '../numbers.js';

export const D = dec; // "0,3" → exakt tal

// 10^n som exakt tal.
export const pow10 = (n) => (n >= 0 ? q(10 ** n) : q(1, 10 ** -n));

// Ett tal i data.expr (parseExpr): decimalkomma, vanligt minus och inga mellanrum.
export const plain = (a) => fmt(a).replace(/[\s  ]/g, '').replace('−', '-');

// Ett bråk i TeX: heltal som tal, annars \dfrac med minus framför.
export function texFrac(a, cmd = 'dfrac') {
  if (isInt(a)) return tex(a);
  return `${a.num < 0 ? '-' : ''}\\${cmd}{${Math.abs(a.num)}}{${a.den}}`;
}

// Blandad form i TeX (9/2 → 4½); ett äkta bråk står som bråk.
export function texMixed(a) {
  if (isInt(a) || Math.abs(a.num) < a.den) return texFrac(a);
  const whole = Math.trunc(a.num / a.den);
  return `${tex(q(whole))}\\tfrac{${Math.abs(a.num) % a.den}}{${a.den}}`;
}

// Svaret på en bråkfråga: bråket och, när det är större än 1, också blandad form.
export function fracAnswer(a) {
  return isInt(a) || Math.abs(a.num) < a.den ? `\\(${texFrac(a)}\\)` : `\\(${texFrac(a)} = ${texMixed(a)}\\)`;
}

// Vanliga fel som går att skriva och inte är svaret.
export const keepMistakes = (mistakes, value, finite = true) =>
  mistakes.filter((m, i) => m.value && (!finite || decimals(m.value) !== null) && !eq(m.value, value)
    && mistakes.findIndex((x) => x.value && eq(x.value, m.value)) === i);

// En fråga med ett tal (och en enhet efter rutan) som svar.
export function numberProblem({ prompt, value, unit = '', data, solution, mistakes = [], answer }) {
  return {
    kind: 'number',
    answerValue: value,
    unit,
    prompt,
    data,
    answer: answer ?? `\\(${tex(value)}\\)${unit ? ` ${unit}` : ''}`,
    solution,
    mistakes: keepMistakes(mistakes, value),
  };
}

// En fråga med ett bråk som svar (form: 'simplest', 'mixed' eller 'any', se forms.js).
export function fractionProblem({ prompt, value, form = 'simplest', data, solution, mistakes = [], answer }) {
  return {
    kind: 'fraction',
    answerValue: value,
    form,
    prompt,
    data,
    answer: answer ?? fracAnswer(value),
    solution,
    mistakes: keepMistakes(mistakes, value, false),
  };
}

// En fråga med timmar och minuter som svar; minutes är ett heltal.
export function timeProblem({ prompt, minutes, data, solution, mistakes = [] }) {
  const value = q(minutes);
  return {
    kind: 'time',
    answerValue: value,
    prompt,
    data,
    answer: hoursText(minutes),
    solution,
    mistakes: keepMistakes(mistakes, value),
  };
}

export const hoursText = (minutes) => `${Math.floor(minutes / 60)} h ${minutes % 60} min`;

// En fråga där svaret är exponenten: basen står tryckt och eleven skriver exponenten.
export function powerProblem({ prompt, base, exponent, data, solution, mistakes = [] }) {
  const value = q(exponent);
  return {
    kind: 'power',
    answerValue: value,
    base: String(base),
    prompt,
    data,
    answer: `\\(${base}^{${exponent}}\\)`,
    solution,
    mistakes: keepMistakes(mistakes, value),
  };
}

// En fråga med ett tal i grundpotensform som svar; m med 1 ≤ m < 10.
export function sciProblem({ prompt, m, e, data, solution, mistakes = [] }) {
  const same = (a, b) => eq(a.m, b.m) && a.e === b.e;
  const kept = mistakes.filter((x, i) => !same(x.sci, { m, e }) && mistakes.findIndex((y) => same(y.sci, x.sci)) === i);
  return {
    kind: 'sci',
    answerValue: { m, e },
    prompt,
    data,
    answer: `\\(${sciTex(m, e)}\\)`,
    solution,
    mistakes: kept,
  };
}

export const sciTex = (m, e) => `${tex(m)} \\cdot 10^{${e}}`;
