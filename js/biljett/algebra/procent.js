// Kategori 11 i biljetten Algebra: förändringsfaktor, som i procentfrågan på övningsproven. (a) teckna det nya priset
// (en läsfråga), (b) lös en ekvation med en förändringsfaktor, (c) välj ekvationen för en förändring i två steg.

import { pick, randInt, shuffle } from '../../representationer/random.js';
import { fmt, q, tex } from '../numbers.js';
import { choiceProblem, expressionProblem, numberProblem } from './common.js';

const factorOf = (p, up) => q(up ? 100 + p : 100 - p, 100);
const text = (a) => fmt(a); // 0,7
const texq = (a) => tex(a); // 0{,}7

function newPrice(rng) {
  const p = pick(rng, [10, 20, 25, 30, 40, 50]);
  const up = rng() < 0.5;
  const f = factorOf(p, up);
  const part = q(p, 100);
  return expressionProblem({
    prompt: `Ett pris på \\(x\\) kr ${up ? 'höjs' : 'sänks'} med ${p} %. Teckna ett uttryck för det nya priset.`,
    accept: [`${text(f)}x`],
    mode: 'equivalent',
    variables: 'x',
    data: { p, up },
    solution: [
      up ? `Efter höjningen är priset \\(100 + ${p} = ${100 + p}\\) % av det gamla.` : `Efter sänkningen är \\(100 - ${p} = ${100 - p}\\) % av priset kvar.`,
      `\\(${100 + (up ? p : -p)}\\) % \\(= ${texq(f)}\\), så det nya priset är \\(${texq(f)}x\\) kr. \\(${texq(f)}\\) är förändringsfaktorn.`,
    ],
    mistakes: [
      { expr: `${text(part)}x`, text: `\\(${texq(part)}x\\) är ${up ? 'höjningen' : 'sänkningen'}, inte det nya priset. Det nya priset är \\(${texq(f)}x\\).` },
      { expr: `x${up ? '+' : '-'}${p}`, text: `Priset ${up ? 'höjs' : 'sänks'} med ${p} procent, inte med ${p} kronor. ${p} % av \\(x\\) är \\(${texq(part)}x\\).` },
    ],
  });
}

function solveFactor(rng) {
  const p = pick(rng, [10, 20, 25, 30, 40, 50]);
  const up = rng() < 0.5;
  const f = factorOf(p, up);
  const price = 20 * randInt(rng, 5, 50);
  const after = (price * f.num) / f.den;
  return numberProblem({
    prompt: `Ett pris ${up ? 'höjs' : 'sänks'} med ${p} % och blir ${after} kr. Då gäller \\(${texq(f)}x = ${after}\\), där \\(x\\) är priset före. Lös ekvationen.`,
    value: q(price),
    data: { equation: `${text(f)}x=${after}` },
    solution: [`\\(${texq(f)}x = ${after} \\qquad |\\; /\\,${texq(f)}\\)`, `\\(x = \\dfrac{${after}}{${texq(f)}} = ${price}\\)`, `Pröva: \\(${texq(f)} \\cdot ${price} = ${after}\\).`],
    mistakes: [{ value: q(after * f.num, f.den), text: `Du multiplicerade med \\(${texq(f)}\\). För att få \\(x\\) ensamt delar du båda leden med \\(${texq(f)}\\).` }],
  });
}

// Först ± a kr, sedan ± p %. Alternativen är de vanliga felen: procenten bara på x, procenttalet som faktor och
// förändringsfaktorn åt fel håll. Inte 50 %: då är procenttalet 0,5 samma tal som en förändringsfaktor, och två
// alternativ blir lika.
function twoSteps(rng) {
  const p = pick(rng, [10, 20, 30, 40]);
  const up = rng() < 0.5;
  const addUp = rng() < 0.6;
  const a = 10 * randInt(rng, 2, 10);
  let price;
  do price = 10 * randInt(rng, 10, 80); while (!addUp && price <= a);
  const f = factorOf(p, up);
  const g = factorOf(p, !up);
  const part = q(p, 100);
  const inner = price + (addUp ? a : -a);
  const after = (inner * f.num) / f.den;
  const s = addUp ? '+' : '-';
  const variants = [
    { right: true, expr: [`${text(f)}(x${s}${a})`, String(after)], tex: `${texq(f)}(x ${s} ${a}) = ${after}` },
    { expr: [`${text(f)}x${s}${a}`, String(after)], tex: `${texq(f)}x ${s} ${a} = ${after}`, why: `Procenten räknas på det nya priset \\(x ${s} ${a}\\), så det behövs en parentes.` },
    { expr: [`${text(part)}(x${s}${a})`, String(after)], tex: `${texq(part)}(x ${s} ${a}) = ${after}`, why: `\\(${texq(part)}\\) är ${up ? 'höjningen' : 'sänkningen'}. Priset efter är \\(${100 + (up ? p : -p)}\\) %, alltså förändringsfaktorn \\(${texq(f)}\\).` },
    { expr: [`${text(g)}(x${s}${a})`, String(after)], tex: `${texq(g)}(x ${s} ${a}) = ${after}`, why: `\\(${texq(g)}\\) är förändringsfaktorn för en ${up ? 'sänkning' : 'höjning'}. En ${up ? 'höjning' : 'sänkning'} med ${p} % har förändringsfaktorn \\(${texq(f)}\\).` },
  ];
  const options = shuffle(variants, rng).map((v, i) => ({ ...v, id: 'ABCD'[i] }));
  const right = options.find((o) => o.right).id;
  return choiceProblem({
    prompt: `Priset på en vara ${addUp ? 'höjdes' : 'sänktes'} först med ${a} kr och ${up ? 'höjdes' : 'sänktes'} sedan med ${p} %. Då kostade varan ${after} kr. Kalla priset från början \\(x\\) kr. Vilken ekvation beskriver priserna?`,
    options: options.map(({ id, tex: t, expr }) => ({ id, tex: t, expr })),
    right,
    data: { price, add: addUp ? a : -a, p, up },
    solution: [
      `Efter den första förändringen är priset \\(x ${s} ${a}\\) kr.`,
      `${up ? 'Höjningen' : 'Sänkningen'} med ${p} % räknas på det nya priset, med förändringsfaktorn \\(${texq(f)}\\): \\(${texq(f)}(x ${s} ${a}) = ${after}\\).`,
    ],
    mistakes: options.filter((o) => !o.right).map((o) => ({ choices: o.id, text: o.why })),
  });
}

export const forandringsfaktor = {
  id: 'forandringsfaktor',
  name: 'Förändringsfaktor',
  generate(rng, variant) {
    if (variant === 0) return newPrice(rng);
    if (variant === 1) return solveFactor(rng);
    return twoSteps(rng);
  },
};
