// Kategori 1–4 i biljetten Tal och räkning: negativa tal, räkneordning, gånger och delat med decimaltal och roten ur.

import { pick, randInt, shuffle } from '../../representationer/random.js';
import { add, decimals, div, fmt, mul, q, sub, tex, texPar } from '../numbers.js';
import { D, numberProblem, plain, pow10 } from './common.js';

// ---------------------------------------------------------------- 1 Negativa tal

// a − b − (c − d) eller −a − (c − d) − b, där parentesen blir negativ, eller ett decimaltal minus ett större.
function negParen(rng) {
  const r = rng();
  if (r < 0.7) {
    const first = r < 0.4;
    const a = randInt(rng, 1, 12);
    const b = randInt(rng, 1, 12);
    const d = randInt(rng, 2, 12);
    const c = randInt(rng, 1, d - 1);
    const inner = c - d;
    const texE = first ? `${a} - ${b} - (${c} - ${d})` : `-${a} - (${c} - ${d}) - ${b}`;
    const value = q(first ? a - b - inner : -a - inner - b);
    const after = first ? `${a} - ${b} + ${-inner}` : `-${a} + ${-inner} - ${b}`;
    return numberProblem({
      prompt: `Beräkna \\(${texE}\\).`,
      value,
      data: { expr: first ? `${a}-${b}-(${c}-${d})` : `-${a}-(${c}-${d})-${b}` },
      solution: [
        `Räkna parentesen först: \\(${c} - ${d} = ${inner}\\).`,
        `Minus framför ett negativt tal blir plus: \\(-(${inner}) = +${-inner}\\).`,
        `\\(${after} = ${tex(value)}\\)`,
      ],
      mistakes: [{ value: q(first ? a - b + inner : -a + inner - b), text: `Du räknade \\(-(${inner})\\) som \\(${inner}\\). Minus framför ett negativt tal blir plus: \\(-(${inner}) = +${-inner}\\).` }],
    });
  }
  let x, y;
  do {
    x = randInt(rng, 1, 90);
    y = randInt(rng, x + 1, 99);
  } while (x % 10 === 0 && y % 10 === 0);
  const X = q(x, 10);
  const Y = q(y, 10);
  const value = sub(X, Y);
  return numberProblem({
    prompt: `Beräkna \\(${tex(X)} - ${tex(Y)}\\).`,
    value,
    data: { expr: `${plain(X)}-${plain(Y)}` },
    solution: [
      'Du tar bort mer än du har, så svaret blir negativt.',
      `Skillnaden är \\(${tex(Y)} - ${tex(X)} = ${tex(sub(Y, X))}\\), med minus framför: \\(${tex(value)}\\).`,
    ],
    mistakes: [{ value: sub(Y, X), text: 'Svaret ska vara negativt: du tar bort mer än du har.' }],
  });
}

// Gånger och delat med tecken, och (c − d) · (d − c).
function negSigns(rng) {
  const a = randInt(rng, 2, 12);
  const b = randInt(rng, 2, 12);
  const p = a * b;
  const SHAPES = {
    mm: [`(-${a}) \\cdot (-${b})`, `(-${a})·(-${b})`, p, 'Två negativa faktorer ger en positiv produkt.'],
    mp: [`(-${a}) \\cdot ${b}`, `(-${a})·${b}`, -p, 'En negativ och en positiv faktor ger en negativ produkt.'],
    pm: [`${a} \\cdot (-${b})`, `${a}·(-${b})`, -p, 'En positiv och en negativ faktor ger en negativ produkt.'],
    dmm: [`\\dfrac{-${p}}{-${a}}`, `(-${p})/(-${a})`, b, 'Negativt delat med negativt ger en positiv kvot.'],
    dmp: [`\\dfrac{-${p}}{${a}}`, `(-${p})/${a}`, -b, 'Negativt delat med positivt ger en negativ kvot.'],
    dpm: [`\\dfrac{${p}}{-${a}}`, `${p}/(-${a})`, -b, 'Positivt delat med negativt ger en negativ kvot.'],
  };
  const shape = pick(rng, [...Object.keys(SHAPES), 'paren']);
  let texE, exprE, value, rule;
  if (shape === 'paren') {
    let c, d;
    do {
      c = randInt(rng, 1, 12);
      d = randInt(rng, 1, 12);
    } while (c === d);
    const x = c - d;
    texE = `(${c} - ${d}) \\cdot (${d} - ${c})`;
    exprE = `(${c}-${d})·(${d}-${c})`;
    value = x * -x;
    rule = `Parenteserna först: \\(${c} - ${d} = ${x}\\) och \\(${d} - ${c} = ${-x}\\). Ett negativt och ett positivt tal ger en negativ produkt.`;
  } else {
    [texE, exprE, value, rule] = SHAPES[shape];
  }
  const v = q(value);
  return numberProblem({
    prompt: `Beräkna \\(${texE}\\).`,
    value: v,
    data: { expr: exprE },
    solution: [rule, `\\(${texE} = ${tex(v)}\\)`],
    mistakes: [{ value: q(-value), text: `Fel tecken. ${rule}` }],
  });
}

// Faktorn, täljaren eller nämnaren som saknas. Minst ett av talen är negativt.
function negMissing(rng) {
  const ask = pick(rng, ['factor', 'numerator', 'denominator']);
  const signed = (lo, hi) => randInt(rng, lo, hi) * (rng() < 0.5 ? -1 : 1);
  let x, y;
  do {
    x = signed(2, 12);
    y = signed(2, 9);
  } while (x > 0 && y > 0);
  const t = (n) => tex(q(n));
  const sign = 'Fel tecken. Två tal med samma tecken ger en positiv produkt eller kvot, och två tal med olika tecken en negativ.';
  if (ask === 'factor') {
    const P = x * y;
    return numberProblem({
      prompt: `Produkten av två tal är \\(${t(P)}\\) och den ena faktorn är \\(${t(y)}\\). Vad är den andra faktorn?`,
      value: q(x),
      data: { ask, product: P, factor: y },
      solution: [
        `Den andra faktorn är produkten delad med faktorn: \\(\\dfrac{${P}}{${y}} = ${x}\\).`,
        `Kontroll: \\(${texPar(q(y))} \\cdot ${texPar(q(x))} = ${P}\\).`,
      ],
      mistakes: [{ value: q(-x), text: sign }],
    });
  }
  const k = x;
  const n = y;
  const T = k * n;
  if (ask === 'numerator') {
    return numberProblem({
      prompt: `Kvoten av två tal är \\(${t(k)}\\) och nämnaren är \\(${t(n)}\\). Vad är täljaren?`,
      value: q(T),
      data: { ask, quotient: k, denominator: n },
      solution: [
        `Täljaren delad med nämnaren är kvoten, så täljaren är kvoten gånger nämnaren: \\(${texPar(q(k))} \\cdot ${texPar(q(n))} = ${T}\\).`,
        `Kontroll: \\(\\dfrac{${T}}{${n}} = ${k}\\).`,
      ],
      mistakes: [{ value: q(-T), text: sign }],
    });
  }
  return numberProblem({
    prompt: `Kvoten av två tal är \\(${t(k)}\\) och täljaren är \\(${t(T)}\\). Vad är nämnaren?`,
    value: q(n),
    data: { ask, quotient: k, numerator: T },
    solution: [
      `Nämnaren är täljaren delad med kvoten: \\(\\dfrac{${T}}{${k}} = ${n}\\).`,
      `Kontroll: \\(\\dfrac{${T}}{${n}} = ${k}\\).`,
    ],
    mistakes: [{ value: q(-n), text: sign }],
  });
}

export const negativa = {
  id: 'negativa',
  name: 'Negativa tal',
  generate(rng, variant) {
    if (variant === 0) return negParen(rng);
    if (variant === 1) return negSigns(rng);
    return negMissing(rng);
  },
};

// ---------------------------------------------------------------- 2 Räkneordning

const FIRST = 'Gånger går före plus och minus.';

function orderInts(rng) {
  let a, b, c;
  do {
    a = randInt(rng, 20, 60);
    b = randInt(rng, 2, 9);
    c = randInt(rng, 2, 9);
  } while (b * c >= a);
  const d = randInt(rng, 1, 9);
  const shape = pick(rng, ['amd', 'pm', 'am']);
  const bc = b * c;
  const [texE, exprE, value, left, rest] = {
    amd: [`${a} - ${b} \\cdot ${c} + ${d}`, `${a}-${b}·${c}+${d}`, a - bc + d, (a - b) * c + d, `${a} - ${bc} + ${d}`],
    pm: [`${a} + ${b} \\cdot ${c}`, `${a}+${b}·${c}`, a + bc, (a + b) * c, `${a} + ${bc}`],
    am: [`${a} - ${b} \\cdot ${c}`, `${a}-${b}·${c}`, a - bc, (a - b) * c, `${a} - ${bc}`],
  }[shape];
  return numberProblem({
    prompt: `Beräkna \\(${texE}\\).`,
    value: q(value),
    data: { expr: exprE },
    solution: [FIRST, `\\(${b} \\cdot ${c} = ${bc}\\)`, `\\(${rest} = ${value}\\)`],
    mistakes: [{ value: q(left), text: `Du räknade från vänster. ${FIRST} Räkna \\(${b} \\cdot ${c}\\) först.` }],
  });
}

function orderDecimals(rng) {
  const w = D(pick(rng, ['0,5', '0,2', '0,25', '1,5']));
  const a = randInt(rng, 10, 60);
  const b = randInt(rng, 2, 20);
  const plus = rng() < 0.5;
  const op = plus ? '+' : '-';
  const prod = mul(q(b), w);
  const value = plus ? add(q(a), prod) : sub(q(a), prod);
  return numberProblem({
    prompt: `Beräkna \\(${a} ${op} ${b} \\cdot ${tex(w)}\\).`,
    value,
    data: { expr: `${a}${op}${b}·${plain(w)}` },
    solution: [FIRST, `\\(${b} \\cdot ${tex(w)} = ${tex(prod)}\\)`, `\\(${a} ${op} ${tex(prod)} = ${tex(value)}\\)`],
    mistakes: [{ value: mul(q(plus ? a + b : a - b), w), text: `Du räknade från vänster. ${FIRST} Räkna \\(${b} \\cdot ${tex(w)}\\) först.` }],
  });
}

function orderPowers(rng) {
  const shape = pick(rng, ['sum', 'times', 'tens']);
  if (shape === 'sum') {
    const a = randInt(rng, 2, 9);
    const b = randInt(rng, 2, 4);
    const value = a * a + b ** 3;
    return numberProblem({
      prompt: `Beräkna \\(${a}^2 + ${b}^3\\).`,
      value: q(value),
      data: { expr: `${a}^2+${b}^3` },
      solution: ['Potenser först.', `\\(${a}^2 = ${a} \\cdot ${a} = ${a * a}\\) och \\(${b}^3 = ${b} \\cdot ${b} \\cdot ${b} = ${b ** 3}\\)`, `\\(${a * a} + ${b ** 3} = ${value}\\)`],
      mistakes: [{ value: q(2 * a + 3 * b), text: `\\(${a}^2\\) betyder \\(${a} \\cdot ${a}\\), inte \\(${a} \\cdot 2\\).` }],
    });
  }
  if (shape === 'times') {
    const c = randInt(rng, 2, 5);
    const a = randInt(rng, 2, 6);
    const value = c * a * a;
    return numberProblem({
      prompt: `Beräkna \\(${c} \\cdot ${a}^2\\).`,
      value: q(value),
      data: { expr: `${c}·${a}^2` },
      solution: ['Potenser före gånger.', `\\(${a}^2 = ${a * a}\\)`, `\\(${c} \\cdot ${a * a} = ${value}\\)`],
      mistakes: [{ value: q((c * a) ** 2), text: `Potensen gäller bara ${a}. Räkna \\(${a}^2\\) först och multiplicera sedan med ${c}.` }],
    });
  }
  let exps;
  do {
    exps = shuffle([0, 1, 2, 3, 4, 5], rng).slice(0, 3).sort((x, y) => y - x);
  } while (rng() < 0.5 && !exps.includes(0));
  const value = exps.reduce((s, e) => add(s, pow10(e)), q(0));
  const texE = exps.map((e) => `10^{${e}}`).join(' + ');
  return numberProblem({
    prompt: `Beräkna \\(${texE}\\).`,
    value,
    data: { expr: exps.map((e) => `10^${e}`).join('+') },
    solution: ['Potenser först. \\(10^n\\) är en etta med n nollor, och \\(10^0 = 1\\).', `\\(${exps.map((e) => tex(pow10(e))).join(' + ')} = ${tex(value)}\\)`],
    mistakes: exps.includes(0) ? [{ value: sub(value, q(1)), text: '\\(10^0 = 1\\), inte 0. Ett tal upphöjt till 0 är 1.' }] : [],
  });
}

export const rakneordning = {
  id: 'rakneordning',
  name: 'Räkneordning',
  generate(rng, variant) {
    if (variant === 0) return orderInts(rng);
    if (variant === 1) return orderDecimals(rng);
    return orderPowers(rng);
  },
};

// ---------------------------------------------------------------- 3 Gånger och delat med decimaltal

const WORDS = [
  ['tre tiondelar', '0,3'], ['fem tiondelar', '0,5'], ['två hundradelar', '0,02'], ['fem hundradelar', '0,05'],
  ['tjugofem hundradelar', '0,25'], ['femton tusendelar', '0,015'], ['fyra tusendelar', '0,004'],
];
const BIG = [20, 30, 40, 50, 60, 80, 150, 200, 250, 300, 400, 450, 600, 800, 2000, 3000, 5000, 20000, 30000, 200000, 300000, 3000000];
const PART = ['', 'tiondelar', 'hundradelar', 'tusendelar'];
const shiftMistakes = (value) => [
  { value: mul(value, q(10)), text: 'Kommat står ett steg för långt till höger: svaret är tio gånger för stort.' },
  { value: div(value, q(10)), text: 'Kommat står ett steg för långt till vänster: svaret är tio gånger för litet.' },
];

// Antal decimaler och talet utan komma: 0,02 → [2, 2].
const unscaled = (a) => {
  const k = decimals(a);
  return [k, mul(a, pow10(k)).num];
};

function productOf(rng) {
  if (rng() < 0.6) {
    let N, word, W, value;
    do {
      N = pick(rng, BIG);
      [word, W] = pick(rng, WORDS);
      value = mul(q(N), D(W));
    } while (decimals(value) > 2 || value.num < value.den / 10);
    const [k, Wi] = unscaled(D(W));
    return numberProblem({
      prompt: `Beräkna produkten av ${fmt(q(N))} och ${word}.`,
      value,
      data: { expr: `${N}·${W}`, words: true },
      solution: [
        `${word[0].toUpperCase()}${word.slice(1)} är \\(${tex(D(W))}\\), alltså ${Wi} ${PART[k]}: ${Wi} delat med ${fmt(pow10(k))}.`,
        `\\(${tex(q(N))} \\cdot ${tex(D(W))} = \\dfrac{${tex(q(N))} \\cdot ${Wi}}{${tex(pow10(k))}} = \\dfrac{${tex(q(N * Wi))}}{${tex(pow10(k))}} = ${tex(value)}\\)`,
      ],
      mistakes: shiftMistakes(value),
    });
  }
  const X = D(pick(rng, ['0,2', '0,3', '0,4', '0,5', '0,6', '0,7', '0,8', '0,9', '1,5', '2,5']));
  const Y = D(pick(rng, ['0,2', '0,3', '0,4', '0,6', '0,7', '0,8', '0,9', '0,02', '0,03', '0,04', '0,06', '0,07', '0,08', '0,09']));
  const value = mul(X, Y);
  const [kx, xi] = unscaled(X);
  const [ky, yi] = unscaled(Y);
  return numberProblem({
    prompt: `Beräkna \\(${tex(X)} \\cdot ${tex(Y)}\\).`,
    value,
    data: { expr: `${plain(X)}·${plain(Y)}` },
    solution: [
      `Räkna utan komma: \\(${xi} \\cdot ${yi} = ${xi * yi}\\).`,
      `Faktorerna har tillsammans ${kx + ky} decimaler, så dela med ${fmt(pow10(kx + ky))}: \\(\\dfrac{${xi * yi}}{${tex(pow10(kx + ky))}} = ${tex(value)}\\).`,
    ],
    mistakes: shiftMistakes(value),
  });
}

function quotientBySmall(rng) {
  const wash = rng() < 0.3;
  const B = D(pick(rng, wash ? ['0,04', '0,05', '0,02', '0,25'] : ['0,2', '0,5', '0,02', '0,04', '0,05', '0,25', '0,004']));
  const a = wash ? randInt(rng, 1, 3) : rng() < 0.7 ? randInt(rng, 2, 99) : randInt(rng, 10, 99) * 10;
  const value = div(q(a), B);
  const [k, Bi] = unscaled(B);
  const line = `\\(\\dfrac{${a}}{${tex(B)}} = \\dfrac{${tex(q(a * 10 ** k))}}{${Bi}} = ${tex(value)}\\)`;
  const lengthen = `Förläng så att nämnaren blir ett heltal: multiplicera täljaren och nämnaren med ${fmt(pow10(k))}.`;
  const mistakes = [...shiftMistakes(value), { value: mul(q(a), B), text: wash ? 'Du multiplicerade. Antalet tvättar får du genom att dela hela mängden med mängden per tvätt.' : 'Du multiplicerade. Kvoten är det första talet delat med det andra.' }];
  if (wash) {
    return numberProblem({
      prompt: `${a} liter tvättmedel räcker till hur många tvättar om varje tvätt tar ${fmt(B)} liter?`,
      value,
      unit: 'tvättar',
      data: { expr: `${a}/${plain(B)}` },
      solution: [`Antalet tvättar är hela mängden delad med mängden per tvätt.`, lengthen, line],
      mistakes,
    });
  }
  return numberProblem({
    prompt: `Beräkna kvoten av ${a} och ${fmt(B)}.`,
    value,
    data: { expr: `${a}/${plain(B)}` },
    solution: [`Kvoten är ${a} delat med ${fmt(B)}.`, lengthen, line],
    mistakes,
  });
}

function quotientByBig(rng) {
  const b = pick(rng, [20, 40, 50, 200, 400, 500, 2000, 4000, 5000]);
  let a;
  do a = randInt(rng, 2, 999); while (a % b === 0 || decimals(q(a, b)) > 4);
  const value = q(a, b);
  const s = [2, 4, 5].find((x) => Number.isInteger(Math.log10(b / x)) && b / x >= 10);
  const tens = b / s;
  const part = q(a, s);
  return numberProblem({
    prompt: `Beräkna kvoten av ${a} och ${fmt(q(b))}. Svara i decimalform.`,
    value,
    data: { expr: `${a}/${b}` },
    solution: [
      `${fmt(q(b))} är ${s} · ${fmt(q(tens))}. Dela först med ${s} och sedan med ${fmt(q(tens))}.`,
      `\\(\\dfrac{${a}}{${s}} = ${tex(part)}\\)`,
      `Att dela med ${fmt(q(tens))} flyttar kommat ${Math.log10(tens)} steg åt vänster: \\(${tex(value)}\\).`,
    ],
    mistakes: shiftMistakes(value),
  });
}

export const decimaltal = {
  id: 'decimaltal',
  name: 'Gånger och delat med decimaltal',
  generate(rng, variant) {
    if (variant === 0) return productOf(rng);
    if (variant === 1) return quotientBySmall(rng);
    return quotientByBig(rng);
  },
};

// ---------------------------------------------------------------- 4 Roten ur

// Decimaltal som är kvadrater, med roten.
const SQUARE_DECIMALS = [['0,04', '0,2'], ['0,09', '0,3'], ['0,16', '0,4'], ['0,25', '0,5'], ['0,36', '0,6'], ['0,49', '0,7'], ['0,64', '0,8'], ['0,81', '0,9'], ['1,21', '1,1'], ['1,44', '1,2']];
const PRODUCTS = [[2, 8], [2, 18], [2, 32], [2, 50], [3, 12], [3, 27], [5, 20], [6, 24], [7, 28], [2, 72], [3, 48]];
const QUOTIENTS = [[50, 2], [72, 2], [98, 2], [48, 3], [75, 3], [80, 5], [63, 7], [200, 2], [108, 3]];

function rootOfSquare(rng) {
  if (rng() < 0.4) {
    const [square, root] = pick(rng, SQUARE_DECIMALS);
    const s = D(square);
    const r = D(root);
    return numberProblem({
      prompt: `Beräkna \\(\\sqrt{${tex(s)}}\\).`,
      value: r,
      data: { expr: `√${plain(s)}` },
      solution: [`Vilket tal gånger sig självt blir ${fmt(s)}? \\(${tex(r)} \\cdot ${tex(r)} = ${tex(s)}\\), så \\(\\sqrt{${tex(s)}} = ${tex(r)}\\).`],
      mistakes: [{ value: div(r, q(10)), text: `\\(${tex(div(r, q(10)))} \\cdot ${tex(div(r, q(10)))} = ${tex(mul(div(r, q(10)), div(r, q(10))))}\\), inte ${fmt(s)}. Prova \\(${tex(r)} \\cdot ${tex(r)}\\).` }],
    });
  }
  const k = randInt(rng, 2, 15);
  return numberProblem({
    prompt: `Beräkna \\(\\sqrt{${k * k}}\\).`,
    value: q(k),
    data: { expr: `√${k * k}` },
    solution: [`\\(${k} \\cdot ${k} = ${k * k}\\), så \\(\\sqrt{${k * k}} = ${k}\\).`],
    mistakes: [],
  });
}

function rootRule(rng) {
  if (rng() < 0.5) {
    const [a, b] = pick(rng, PRODUCTS);
    const r = Math.sqrt(a * b);
    return numberProblem({
      prompt: `Beräkna \\(\\sqrt{${a}} \\cdot \\sqrt{${b}}\\).`,
      value: q(r),
      data: { expr: `√${a}·√${b}` },
      solution: [`Roten ur och gånger kan byta ordning: \\(\\sqrt{${a}} \\cdot \\sqrt{${b}} = \\sqrt{${a} \\cdot ${b}} = \\sqrt{${a * b}} = ${r}\\).`],
      mistakes: [{ value: q(a * b), text: `Du glömde roten ur: \\(\\sqrt{${a * b}} = ${r}\\).` }],
    });
  }
  const [a, b] = pick(rng, QUOTIENTS);
  const r = Math.sqrt(a / b);
  return numberProblem({
    prompt: `Beräkna \\(\\dfrac{\\sqrt{${a}}}{\\sqrt{${b}}}\\).`,
    value: q(r),
    data: { expr: `√${a}/√${b}` },
    solution: [`Roten ur och delat med kan byta ordning: \\(\\dfrac{\\sqrt{${a}}}{\\sqrt{${b}}} = \\sqrt{\\dfrac{${a}}{${b}}} = \\sqrt{${a / b}} = ${r}\\).`],
    mistakes: [{ value: q(a / b), text: `Du glömde roten ur: \\(\\sqrt{${a / b}} = ${r}\\).` }],
  });
}

function rootBetween(rng) {
  let n, f;
  do {
    n = randInt(rng, 5, 150);
    f = Math.floor(Math.sqrt(n));
  } while (f * f === n);
  const half = Math.floor(n / 2);
  const mistakes = n >= 10 && half !== f ? [{ pair: [q(half), q(half + 1)], text: `\\(\\sqrt{${n}}\\) är inte hälften av ${n}. Vilket tal gånger sig självt blir ungefär ${n}?` }] : [];
  return {
    kind: 'pair',
    answerValue: [q(f), q(f + 1)],
    prompt: `Mellan vilka två heltal ligger \\(\\sqrt{${n}}\\)?`,
    data: { n },
    answer: `${f} och ${f + 1}`,
    solution: [`\\(${f}^2 = ${f * f}\\) och \\(${f + 1}^2 = ${(f + 1) ** 2}\\).`, `${n} ligger mellan ${f * f} och ${(f + 1) ** 2}, så \\(\\sqrt{${n}}\\) ligger mellan ${f} och ${f + 1}.`],
    mistakes,
  };
}

export const rotenUr = {
  id: 'roten-ur',
  name: 'Roten ur',
  generate(rng, variant) {
    if (variant === 0) return rootOfSquare(rng);
    if (variant === 1) return rootRule(rng);
    return rootBetween(rng);
  },
};

