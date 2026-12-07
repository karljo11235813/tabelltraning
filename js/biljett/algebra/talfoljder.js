// Kategori 10 i biljetten Algebra: linjära talföljder (bara linjära). Talföljden står i en tabell med n och aₙ, och
// differensen k och talet på plats 0, m, ger formeln aₙ = kn + m, som på övningsprovens talföljdsfråga.

import { pick, randInt } from '../../representationer/random.js';
import { q } from '../numbers.js';
import { expressionProblem, numberProblem, texPar } from './common.js';
import { P, polyAscii, polyTex } from './poly.js';

const FORM_NOTE = 'Det är rätt, men skriv formeln förenklad, som kn + m.';

function sequence(rng) {
  let k, m;
  do {
    k = pick(rng, [-1, 1]) * randInt(rng, 2, 9);
    m = randInt(rng, -20, 20);
  } while (m === 0 || m === -k); // a₁ = 0 gör tabellen för lätt att läsa fel
  return { k, m, at: (n) => k * n + m };
}

// Tabellen som TeX; missing är platsen som står som ?.
function tableTex(s, missing = null) {
  const ns = [1, 2, 3, 4, 5];
  const values = ns.map((n) => (n === missing ? '?' : String(s.at(n))));
  return `\\(\\begin{array}{c|ccccc} n & ${ns.join(' & ')} \\\\ \\hline a_n & ${values.join(' & ')} \\end{array}\\)`;
}

const tableData = (s, missing = null) => [1, 2, 3, 4, 5].map((n) => [n, n === missing ? null : s.at(n)]);
const grows = (k) => (k > 0 ? `ökar med ${k}` : `minskar med ${-k}`);
const formulaTex = (s) => polyTex(P([s.k, 'n'], [s.m, '']));
const formulaSteps = (s) => [
  `Talföljden ${grows(s.k)} för varje plats, så \\(k = ${s.k}\\).`,
  `\\(m\\) är talet på plats 0, ett steg bakåt från plats 1: \\(m = ${s.at(1)} - ${texPar(s.k)} = ${s.m}\\).`,
  `\\(a_n = ${formulaTex(s)}\\)`,
];

function missingNumber(rng) {
  const s = sequence(rng);
  const n = randInt(rng, 2, 5);
  return numberProblem({
    prompt: `Talföljden är linjär. Vilket tal saknas? ${tableTex(s, n)}`,
    value: q(s.at(n)),
    data: { table: tableData(s, n) },
    solution: [`Talföljden ${grows(s.k)} för varje plats.`, `\\(a_${n} = a_${n - 1} + ${texPar(s.k)} = ${s.at(n - 1)} + ${texPar(s.k)} = ${s.at(n)}\\)`],
    mistakes: [{ value: q(s.at(n - 1) - s.k), text: `Talföljden ${grows(s.k)} för varje plats, så nästa tal är \\(${s.at(n - 1)} + ${texPar(s.k)}\\).` }],
  });
}

function formula(rng) {
  const s = sequence(rng);
  const a1 = s.at(1);
  return expressionProblem({
    prompt: `Talföljden är linjär. Skriv en formel för \\(a_n\\). ${tableTex(s)}`,
    accept: [polyAscii(P([s.k, 'n'], [s.m, '']))],
    variables: 'n',
    lead: 'a_n =',
    formNote: FORM_NOTE,
    data: { table: tableData(s), unsimplified: `${s.k}(n-1)+(${a1})` },
    solution: formulaSteps(s),
    mistakes: [
      { expr: polyAscii(P([s.k, 'n'], [a1, ''])), text: `\\(m\\) är talet på plats 0, inte på plats 1. Gå ett steg bakåt: \\(m = ${a1} - ${texPar(s.k)} = ${s.m}\\).` },
      { expr: polyAscii(P([-s.k, 'n'], [a1 + s.k, ''])), text: `Talföljden ${grows(s.k)}, så \\(k = ${s.k}\\).` },
    ],
  });
}

function farAway(rng) {
  const s = sequence(rng);
  if (rng() < 0.5) {
    const n = randInt(rng, 50, 300);
    return numberProblem({
      prompt: `Talföljden är linjär. Vilket tal står på plats ${n}? ${tableTex(s)}`,
      value: q(s.at(n)),
      data: { table: tableData(s), ask: { place: n } },
      solution: [...formulaSteps(s), `\\(a_{${n}} = ${s.k} \\cdot ${n} ${s.m < 0 ? '-' : '+'} ${Math.abs(s.m)} = ${s.at(n)}\\)`],
      mistakes: [{ value: q(s.k * n + s.at(1)), text: `\\(m\\) är talet på plats 0, inte på plats 1: \\(m = ${s.m}\\), så \\(a_n = ${formulaTex(s)}\\).` }],
    });
  }
  const n = randInt(rng, 20, 200);
  const v = s.at(n);
  const wrong = (v - s.at(1)) / s.k;
  return numberProblem({
    prompt: `Talföljden är linjär. På vilken plats står talet ${v}? ${tableTex(s)}`,
    value: q(n),
    data: { table: tableData(s), ask: { value: v } },
    solution: [...formulaSteps(s), `\\(${formulaTex(s)} = ${v}\\) ger \\(${s.k}n = ${v - s.m}\\) och \\(n = ${n}\\).`, `Kontroll: \\(${s.k} \\cdot ${n} ${s.m < 0 ? '-' : '+'} ${Math.abs(s.m)} = ${v}\\).`],
    mistakes: Number.isInteger(wrong) && wrong > 0 ? [{ value: q(wrong), text: `\\(m\\) är talet på plats 0, inte på plats 1: \\(m = ${s.m}\\), så \\(a_n = ${formulaTex(s)}\\).` }] : [],
  });
}

export const talfoljder = {
  id: 'talfoljder',
  name: 'Linjära talföljder',
  generate(rng, variant) {
    if (variant === 0) return missingNumber(rng);
    if (variant === 1) return formula(rng);
    return farAway(rng);
  },
};
