// Rättningen av de svar som inte är ett tal i en ruta: bråk, potens, grundpotensform, tid, två tal och flerval
// (Tal och räkning). En fråga med kind har answerValue och rutor i en fast ordning, som sidan läser in i
// given.values (eller given.choices för ett flerval):
//
//   number    [tal]                      answerValue q, unit = texten efter rutan ("km/h")
//   fraction  [heltal, täljare, nämnare] answerValue q, form 'simplest', 'mixed' eller 'any'
//   power     [exponent]                 answerValue q (heltal), base = basen som text ("10")
//   sci       [mantissa, exponent]       answerValue { m: q, e: heltal } med 1 ≤ |m| < 10
//   time      [timmar, minuter]          answerValue q i minuter
//   pair      [tal, tal]                 answerValue [q, q], i vilken ordning som helst
//   choices   given.choices "ZQR"        answerValue id:na, options [{ id, text, tex? }]
//   xy        [x, y]                     answerValue [q, q], i den ordningen (Algebra, ekvationssystem)
//   roots     [x₁, x₂]                   answerValue [q, q], i vilken ordning som helst (Algebra, andragradsekvationer)
//   expression, equation                 en rad med ett uttryck eller en ekvation, rättad i algebra-forms.js
//   fraction-decimal [täljare, nämnare, decimaltal]  answerValue q med ändlig decimalform, lead = det som står före
//             likheten ("2^{-3}"); båda delarna ska vara rätt, och ett vanligt fel känns igen i vilken del det än står
//
// Rätt värde i fel form (ett oförkortat bråk, 18 · 10^5, 0 h 160 min) är fel men wrongForm, så att lösningen kan
// säga varför. Vanliga fel är { value }, { sci }, { pair } eller { choices } med text, och jämförs med värdet.

import { gcd } from '../representationer/rational.js';
import { absq, add, div, eq, isInt, lt, mul, parseAnswer, q, sub } from './numbers.js';
import { algebraMistake, algebraText, checkAlgebra } from './algebra-forms.js';

const TEN = q(10);
const ONE = q(1);
const ZERO = q(0);
const trim = (v) => String(v ?? '').trim();

export const FORM_NOTES = {
  simplest: 'Värdet är rätt, men bråket ska vara förkortat så långt det går.',
  mixed: 'Värdet är rätt, men svaret ska stå i blandad form med bråket förkortat, till exempel 2 2/3.',
  sci: 'Värdet är rätt, men i grundpotensform ska talet framför 10 vara minst 1 och mindre än 10.',
  time: 'Värdet är rätt, men minuterna ska vara färre än 60.',
  'fraction-decimal': 'Värdet är rätt, men bråket ska ha heltal i täljaren och nämnaren.',
  expression: 'Det är rätt, men inte förenklat så långt som möjligt.',
  equation: 'Ekvationen stämmer, men skriv upp den som texten säger, utan att börja lösa den.',
};

const isAlgebra = (problem) => problem.kind === 'expression' || problem.kind === 'equation';

export function formNote(problem) {
  if (problem.formNote) return problem.formNote;
  if (problem.kind === 'fraction') return problem.form === 'mixed' ? FORM_NOTES.mixed : FORM_NOTES.simplest;
  return FORM_NOTES[problem.kind] ?? '';
}

// ---- Läsa rutorna ----

// { value, whole, num, den } (tomma rutor är null), eller null när svaret inte är komplett: varken ett heltal eller
// både täljare och nämnare, nämnaren 0 eller en ruta som inte är ett tal. Minus i heltalet gäller hela talet.
export function readFraction(values) {
  const [w, n, d] = values.map(trim);
  if (n === '' && d === '') {
    if (w === '') return null;
    const whole = parseAnswer(w);
    return whole ? { value: whole, whole, num: null, den: null } : null;
  }
  if (n === '' || d === '') return null;
  const num = parseAnswer(n);
  const den = parseAnswer(d);
  if (!num || !den || den.num === 0) return null;
  const part = div(num, den);
  if (w === '') return { value: part, whole: null, num, den };
  const whole = parseAnswer(w);
  if (!whole) return null;
  return { value: whole.num < 0 ? sub(whole, part) : add(whole, part), whole, num, den };
}

// Bara heltalsrutan med ett heltal, eller ett förkortat bråk med ett heltal framför bara när bråket är äkta. Ett
// heltal skrivet som 12/1 godtas. 'mixed' kräver dessutom heltalet när bråket annars vore oegentligt.
export function isFractionForm(fr, form) {
  if (form === 'any') return true;
  if (fr.num === null) return isInt(fr.whole);
  if (!isInt(fr.num) || !isInt(fr.den) || fr.num.num === 0 || fr.den.num < 1) return false;
  const n = Math.abs(fr.num.num);
  if (gcd(n, fr.den.num) !== 1) return false;
  if (fr.den.num === 1) return fr.whole === null;
  if (fr.whole !== null) return isInt(fr.whole) && fr.whole.num !== 0 && fr.num.num > 0 && n < fr.den.num;
  return !(form === 'mixed' && n > fr.den.num);
}

// { m, e } eller null: båda rutorna, och exponenten ett heltal.
export function readSci(values) {
  const [m, e] = values.map(trim);
  if (m === '' || e === '') return null;
  const mantissa = parseAnswer(m);
  const exponent = parseAnswer(e);
  if (!mantissa || !exponent || !isInt(exponent)) return null;
  return { m: mantissa, e: exponent.num };
}

// Kommat flyttat tills 1 ≤ |m| < 10 (0 står kvar).
export function normalizeSci({ m, e }) {
  if (m.num === 0) return { m, e };
  let mm = m;
  let ee = e;
  while (!lt(absq(mm), TEN)) { mm = div(mm, TEN); ee++; }
  while (lt(absq(mm), ONE)) { mm = mul(mm, TEN); ee--; }
  return { m: mm, e: ee };
}

const sciEq = (a, b) => {
  const x = normalizeSci(a);
  const y = normalizeSci(b);
  return eq(x.m, y.m) && x.e === y.e;
};

const isSciForm = ({ m }) => !lt(absq(m), ONE) && lt(absq(m), TEN);

// { minutes, h, min } eller null. En tom ruta är 0, men inte båda.
export function readTime(values) {
  const [h, min] = values.map(trim);
  if (h === '' && min === '') return null;
  const hours = h === '' ? ZERO : parseAnswer(h);
  const minutes = min === '' ? ZERO : parseAnswer(min);
  if (!hours || !minutes) return null;
  return { minutes: add(mul(hours, q(60)), minutes), h: hours, min: minutes };
}

const isTimeForm = ({ h, min }) => isInt(h) && isInt(min) && h.num >= 0 && min.num >= 0 && min.num < 60;

// Talet i rutan utan frågans enhet efter ("72 km/h"); parseAnswer tar själv bort enheter utan snedstreck.
function readNumber(raw, unit) {
  let s = trim(raw);
  if (unit && s.toLowerCase().endsWith(unit.toLowerCase())) s = s.slice(0, -unit.length);
  return parseAnswer(s);
}

const sortChoices = (problem, ids) => {
  const order = (problem.options ?? []).map((o) => o.id);
  return [...new Set(ids)].sort((a, b) => order.indexOf(a) - order.indexOf(b) || a.localeCompare(b)).join('');
};
const sameChoices = (problem, a, b) => sortChoices(problem, [...a]) === sortChoices(problem, [...b]);
const samePair = (a, b) => (eq(a[0], b[0]) && eq(a[1], b[1])) || (eq(a[0], b[1]) && eq(a[1], b[0]));

// Det eleven svarade, läst: { value, form } (form: om formen är rätt), eller null när svaret inte räknas.
function read(problem, given) {
  const values = given.values ?? [];
  switch (problem.kind) {
    case 'number': {
      const v = readNumber(values[0], problem.unit);
      return v && { value: v, form: true };
    }
    case 'fraction': {
      const fr = readFraction(values);
      return fr && { value: fr.value, form: isFractionForm(fr, problem.form ?? 'simplest') };
    }
    case 'power': {
      const v = parseAnswer(values[0]);
      return v && isInt(v) ? { value: v, form: true } : null;
    }
    case 'sci': {
      const s = readSci(values);
      return s && { value: s, form: isSciForm(s) };
    }
    case 'time': {
      const t = readTime(values);
      return t && { value: t.minutes, form: isTimeForm(t) };
    }
    case 'pair':
    case 'roots':
    case 'xy': {
      const a = parseAnswer(values[0]);
      const b = parseAnswer(values[1]);
      return a && b ? { value: [a, b], form: true } : null;
    }
    case 'choices': {
      const ids = trim(given.choices);
      return ids === '' ? null : { value: ids, form: true };
    }
    // [bråket, decimaltalet]. Decimalrutan läses av parseAnswer, så ett bråk där räknas inte som ett svar.
    case 'fraction-decimal': {
      const fr = readFraction(['', values[0], values[1]]);
      const dec = trim(values[2]) === '' ? null : parseAnswer(values[2]);
      return fr && dec ? { value: [fr.value, dec], form: isInt(fr.num) && isInt(fr.den) } : null;
    }
    default:
      throw new Error(`Okänd svarstyp: ${problem.kind}`);
  }
}

function sameValue(problem, a, b) {
  if (problem.kind === 'fraction-decimal') return eq(a[0], b) && eq(a[1], b);
  if (problem.kind === 'sci') return sciEq(a, b);
  if (problem.kind === 'pair' || problem.kind === 'roots') return samePair(a, b);
  if (problem.kind === 'xy') return eq(a[0], b[0]) && eq(a[1], b[1]);
  if (problem.kind === 'choices') return sameChoices(problem, a, b);
  return eq(a, b);
}

// { complete, correct, wrongForm }.
export function checkKind(problem, given) {
  if (isAlgebra(problem)) return checkAlgebra(problem, given);
  const answer = read(problem, given);
  if (!answer) return { complete: false, correct: false, wrongForm: false };
  const valueOk = sameValue(problem, answer.value, problem.answerValue);
  return { complete: true, correct: valueOk && answer.form, wrongForm: valueOk && !answer.form };
}

// Texten för ett känt vanligt fel, eller null.
export function kindMistake(problem, given) {
  if (isAlgebra(problem)) return algebraMistake(problem, given);
  const answer = read(problem, given);
  if (!answer) return null;
  const key = { sci: 'sci', pair: 'pair', roots: 'pair', xy: 'xy', choices: 'choices' }[problem.kind] ?? 'value';
  // Bråket och decimaltalet: felet i den del som är fel.
  const matches = problem.kind === 'fraction-decimal'
    ? (m) => answer.value.some((v) => eq(v, m.value))
    : (m) => sameValue(problem, answer.value, m[key]);
  const found = (problem.mistakes ?? []).find((m) => m[key] !== undefined && matches(m));
  return found ? found.text : null;
}

// Det eleven skrev, som text (aldrig HTML: view.js sätter in den med esc).
export function kindText(problem, given) {
  const v = (given.values ?? []).map(trim);
  switch (problem.kind) {
    case 'number': {
      const unit = problem.unit && !/[a-zåäö%]$/i.test(v[0] ?? '') ? ` ${problem.unit}` : '';
      return `${v[0] ?? ''}${unit}`;
    }
    case 'fraction': return [v[0], v[1] && v[2] ? `${v[1]}/${v[2]}` : ''].filter(Boolean).join(' ');
    case 'power': return `${problem.base}^${v[0]}`;
    case 'sci': return `${v[0]} · 10^${v[1]}`;
    case 'time': return `${v[0] || 0} h ${v[1] || 0} min`;
    case 'pair': return `${v[0]} och ${v[1]}`;
    case 'xy': return `x = ${v[0]}, y = ${v[1]}`;
    case 'roots': return `x₁ = ${v[0]}, x₂ = ${v[1]}`;
    case 'expression':
    case 'equation': return algebraText(problem, given);
    case 'fraction-decimal': return `${v[0]}/${v[1]} = ${v[2]}`;
    case 'choices': {
      const chosen = new Set(trim(given.choices));
      const picked = (problem.options ?? []).filter((o) => chosen.has(o.id)).map((o) => o.text);
      return picked.length ? picked.join(', ') : 'inget';
    }
    default: return v.join(', ');
  }
}
