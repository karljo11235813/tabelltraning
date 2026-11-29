// Biljettens elva kategorier, i den ordning de kommer i biljetten: grunderna, förändring med tre pilar och
// funktionerna. Varje kategori har tre varianter (generate(rng, variant), variant 0–2) som prövar var sin kritisk
// sida på samma nivå. Talen väljs så att allt går att räkna i huvudet.
//
// En fråga är:
//   prompt    texten (HTML, formler i \( \))
//   bubbles   bubblorna med det som söks som "?" (kategori 5–7), eller saknas
//   chart     ett koordinatsystem (kategori 9–10), place: eleven klickar ut punkten
//   inputs    rutorna: [{ label, suffix, answer }] med exakta svar; tom när svaret är en utsatt punkt
//   point     den rätta punkten [x, y] när eleven ska klicka ut den
//   note      en kort rad under frågan ("Skriv minus för en minskning.")
//   data      frågans tal, så att testerna kan räkna om svaret utan generatorn
//   answer    rätt svar som HTML, solution raderna i lösningen, solutionBubbles bubblorna i lösningen
//   mistakes  vanliga fel: [{ values: [exakta tal i rutornas ordning] eller point, text }]

import { pick, randInt, shuffle } from '../representationer/random.js';
import { q, add, sub, mul, div, eq, isInt, neg, absq, fmt, tex, texPar, decimals } from './numbers.js';

const ONE = q(1);
const HUNDRED = q(100);
const pct = (n) => div(q(n), HUNDRED); // 25 → 0,25
const p100 = (a) => mul(a, HUNDRED); // 0,25 → 25
const D = (text) => { // "1,25" → exakt
  const [w, f = ''] = text.split(',');
  return q(Number(w + f), 10 ** f.length);
};
const MINUS_NOTE = 'Skriv minus för en minskning.';

// pf som text med tecken: "+25 %", "−16 %".
const pfText = (pf) => `${fmt(pf, { plus: true })} %`;
const kr = (a) => `${fmt(a)} kr`;
const krPlus = (a) => `${fmt(a, { plus: true })} kr`;

// Bubblorna för en förändring före → efter (alla tre pilarna ifyllda), för lösningen.
function fullBubbles(before, after, unit = 'kr', caption = ['före', 'efter']) {
  const ff = div(after, before);
  const ski = sub(after, before);
  const value = (a) => (unit === '%' ? `${fmt(a)} %` : `${fmt(a)} ${unit}`);
  const skiText = unit === '%' ? `${fmt(ski, { plus: true })} p.e.` : `${fmt(ski, { plus: true })} ${unit}`;
  return {
    states: [{ caption: caption[0], value: value(before) }, { caption: caption[1], value: value(after) }],
    arrows: [{ ff: fmt(ff), pf: pfText(p100(sub(ff, ONE))), ski: skiText }],
  };
}

// ---------------------------------------------------------------- 1 Procent och decimalform

const SMALL_P = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const MID_P = [12, 15, 18, 23, 25, 35, 38, 45, 48, 55, 64, 72, 85, 96, 10, 20, 30, 40, 60, 70, 90];
const HALF_P = ['0,5', '2,5', '7,5', '12,5', '1,5', '4,5'];
const BIG_P = [105, 110, 120, 125, 130, 140, 150, 175, 200, 220, 250, 300, 350, 400];

function somePercent(rng) {
  const r = rng();
  if (r < 0.3) return q(pick(rng, SMALL_P));
  if (r < 0.8) return q(pick(rng, MID_P));
  return D(pick(rng, HALF_P));
}

const procentDecimal = {
  id: 'procent-decimal',
  name: 'Procent och decimalform',
  generate(rng, variant) {
    const toDecimal = variant === 0 || (variant === 2 && rng() < 0.5);
    const p = variant === 2 ? q(pick(rng, BIG_P)) : somePercent(rng);
    const d = div(p, HUNDRED);
    const meaning = `${fmt(p)} % betyder ${fmt(p)} hundradelar.`;
    const big = variant === 2 ? ['100 % är 1 hel, så mer än 100 % är mer än 1.'] : [];
    if (toDecimal) {
      const mistakes = [{ values: [div(p, q(10))], text: `${fmt(p)} % är ${fmt(p)} hundradelar, inte ${fmt(p)} tiondelar.` }];
      return {
        prompt: `Skriv ${fmt(p)} % i decimalform.`,
        inputs: [{ label: '', suffix: '', answer: d }],
        data: { p, toDecimal },
        answer: fmt(d),
        solution: [meaning, ...big, `\\(${tex(p)}\\,\\% = \\dfrac{${tex(p)}}{100} = ${tex(d)}\\)`],
        mistakes: mistakes.filter((m) => !eq(m.values[0], d)),
      };
    }
    return {
      prompt: `Skriv ${fmt(d)} i procentform.`,
      inputs: [{ label: '', suffix: '%', answer: p }],
      data: { p, toDecimal },
      answer: `${fmt(p)} %`,
      solution: [`${fmt(d)} är ${fmt(p)} hundradelar, och en hundradel är 1 %.`, ...big, `\\(${tex(d)} = ${tex(d)} \\cdot 100\\,\\% = ${tex(p)}\\,\\%\\)`],
      mistakes: [{ values: [mul(d, q(10))], text: `Multiplicera med 100, inte med 10: ${fmt(d)} = ${fmt(p)} %.` }].filter((m) => !eq(m.values[0], p)),
    };
  },
};

// ---------------------------------------------------------------- 2 Andel i procent

const CONTEXTS = [
  (part, whole) => `Av ${whole} elever cyklar ${part} till skolan. Hur många procent cyklar?`,
  (part, whole) => `En påse innehåller ${whole} godisbitar. ${part} av dem är röda. Hur många procent är röda?`,
  (part, whole) => `I en enkät svarade ${whole} personer. ${part} av dem svarade ja. Hur många procent svarade ja?`,
  (part, whole) => `Ett lag spelade ${whole} matcher och vann ${part} av dem. Hur många procent av matcherna vann laget?`,
];

const andel = {
  id: 'andel',
  name: 'Andel i procent',
  generate(rng, variant) {
    let part, whole, prompt, line;
    if (variant === 0) {
      whole = pick(rng, [4, 5, 10, 20, 25, 50]);
      part = randInt(rng, 1, whole - 1);
      const f = 100 / whole;
      line = `Förläng till hundradelar: \\(\\dfrac{${part}}{${whole}} = \\dfrac{${part * f}}{100} = ${part * f}\\,\\%\\)`;
    } else if (variant === 1) {
      whole = pick(rng, [200, 300, 400, 500, 1000]);
      const p = randInt(rng, 1, 99);
      part = (p * whole) / 100;
      line = `Förkorta till hundradelar: \\(\\dfrac{${tex(q(part))}}{${tex(q(whole))}} = \\dfrac{${p}}{100} = ${p}\\,\\%\\)`;
    } else {
      let p;
      do {
        whole = pick(rng, [40, 60, 80, 120, 150, 160, 200, 240, 300]);
        p = pick(rng, [5, 10, 15, 20, 25, 30, 40, 50, 60, 75, 80]);
      } while ((p * whole) % 100 !== 0);
      part = (p * whole) / 100;
    }
    const share = q(part, whole);
    const percent = p100(share);
    prompt = variant === 2 ? pick(rng, CONTEXTS)(part, whole) : `Hur många procent är ${fmt(q(part))} av ${fmt(q(whole))}?`;
    if (variant === 2) line = `\\(\\dfrac{${part}}{${whole}} = ${tex(share)} = ${tex(percent)}\\,\\%\\)`;
    return {
      prompt,
      inputs: [{ label: '', suffix: '%', answer: percent }],
      data: { part, whole },
      answer: `${fmt(percent)} %`,
      solution: [`Andelen är delen delat med det hela: ${fmt(q(part))} av ${fmt(q(whole))}.`, line],
      mistakes: [{ values: [p100(q(whole, part))], text: 'Du delade det hela med delen. Andelen är delen delat med det hela.' }]
        .filter((m) => decimals(m.values[0]) !== null && !eq(m.values[0], percent)),
    };
  },
};

// ---------------------------------------------------------------- 3 Procent av ett tal

const UNITS = ['kr', 'g', 'kg', 'm', 'km', 'liter'];

const procentAv = {
  id: 'procent-av',
  name: 'Procent av ett tal',
  generate(rng, variant) {
    const unit = pick(rng, UNITS);
    let p, N, solution;
    if (variant === 0) {
      if (rng() < 0.6) {
        p = 10;
        N = 10 * randInt(rng, 3, 99);
        solution = [`10 % är en tiondel: \\(${tex(q(N))} / 10 = ${tex(q(N / 10))}\\)`];
      } else {
        p = 1;
        N = 100 * randInt(rng, 2, 99);
        solution = [`1 % är en hundradel: \\(${tex(q(N))} / 100 = ${tex(q(N / 100))}\\)`];
      }
    } else if (variant === 1) {
      p = pick(rng, [20, 30, 40, 60, 70, 80, 90]);
      N = rng() < 0.6 ? 100 * randInt(rng, 1, 9) : 50 * pick(rng, [1, 3, 5, 7, 9]);
      const tenth = q(N, 10);
      solution = [`10 % av ${fmt(q(N))} är ${fmt(tenth)}.`, `${p} % är ${p / 10} gånger så mycket: \\(${p / 10} \\cdot ${tex(tenth)} = ${tex(mul(q(p / 10), tenth))}\\)`];
    } else {
      p = pick(rng, [50, 25, 75, 5]);
      if (p === 50) {
        N = 10 * randInt(rng, 2, 90);
        solution = [`50 % är hälften: \\(${tex(q(N))} / 2 = ${tex(q(N, 2))}\\)`];
      } else if (p === 25) {
        N = 20 * randInt(rng, 1, 20);
        solution = [`25 % är en fjärdedel: \\(${tex(q(N))} / 4 = ${tex(q(N, 4))}\\)`];
      } else if (p === 75) {
        N = 4 * randInt(rng, 2, 50);
        solution = [`75 % är tre fjärdedelar. En fjärdedel är \\(${tex(q(N))} / 4 = ${tex(q(N, 4))}\\)`, `och tre fjärdedelar är \\(3 \\cdot ${tex(q(N, 4))} = ${tex(q(3 * N, 4))}\\)`];
      } else {
        N = 20 * randInt(rng, 2, 40);
        solution = [`10 % av ${fmt(q(N))} är ${fmt(q(N, 10))}, och 5 % är hälften av det: \\(${tex(q(N, 20))}\\)`];
      }
    }
    const ans = mul(pct(p), q(N));
    return {
      prompt: `Hur mycket är ${p} % av ${fmt(q(N))} ${unit}?`,
      inputs: [{ label: '', suffix: unit, answer: ans }],
      data: { p, N },
      answer: `${fmt(ans)} ${unit}`,
      solution,
      mistakes: [{ values: [sub(q(N), ans)], text: `Det är det som blir kvar när ${p} % tas bort. ${p} % av ${fmt(q(N))} är ${fmt(ans)}.` }]
        .filter((m) => !eq(m.values[0], ans)),
    };
  },
};

// ---------------------------------------------------------------- 4 ff och pf

const ffpf = {
  id: 'ff-pf',
  name: 'ff och pf',
  generate(rng, variant) {
    if (variant === 0 || variant === 1) {
      const up = variant === 0;
      const p = up
        ? (rng() < 0.35 ? pick(rng, [100, 110, 120, 150, 200, 250, 300]) : pick(rng, [5, 8, 12, 15, 20, 25, 30, 35, 40, 45, 50, 60, 75]))
        : pick(rng, [1, 2, 4, 5, 8, 10, 12, 15, 20, 25, 30, 35, 40, 45, 60, 75, 90]);
      const left = up ? 100 + p : 100 - p;
      const ff = pct(left);
      const mistakes = [{ values: [pct(p)], text: `${fmt(pct(p))} är bara ${up ? 'ökningen' : 'minskningen'}. ff är hela det nya värdet: ${left} % = ${fmt(ff)}.` }];
      if (up && p >= 100) mistakes.push({ values: [add(ONE, pct(p - 100))], text: `${fmt(add(ONE, pct(p - 100)))} är en ökning med ${p - 100} %. En ökning med ${p} % ger 100 % + ${p} % = ${left} %.` });
      if (!up) mistakes.push({ values: [add(ONE, pct(p))], text: `${fmt(add(ONE, pct(p)))} är en ökning med ${p} %. En minskning ger en förändringsfaktor under 1.` });
      return {
        prompt: `En ${up ? 'ökning' : 'minskning'} med ${p} %. Vilken är förändringsfaktorn?`,
        inputs: [{ label: 'ff =', suffix: '', answer: ff }],
        data: { p, up },
        answer: fmt(ff),
        solution: [up ? `Efter ökningen finns 100 % + ${p} % = ${left} % av det man började med.` : `Efter minskningen finns 100 % − ${p} % = ${left} % kvar.`, `\\(\\text{ff} = ${left}\\,\\% = ${tex(ff)}\\)`],
        solutionBubbles: fullBubbles(HUNDRED, q(left)),
        mistakes: mistakes.filter((m) => !eq(m.values[0], ff)),
      };
    }
    const r = rng();
    const ffText = r < 0.35
      ? pick(rng, ['0,5', '0,6', '0,75', '0,8', '0,85', '0,9', '0,95', '0,97', '0,25', '0,4'])
      : r < 0.65
        ? pick(rng, ['1,05', '1,08', '1,1', '1,2', '1,25', '1,35', '1,5', '1,75'])
        : pick(rng, ['2', '2,2', '2,5', '3', '3,5', '4']);
    const ff = D(ffText);
    const all = p100(ff);
    const pf = sub(all, HUNDRED);
    const kind = pf.num > 0 ? 'en ökning' : 'en minskning';
    const mistakes = [
      { values: [all], text: `${fmt(all)} % är hela värdet efter. Förändringen är ${fmt(all)} % − 100 % = ${pfText(pf)}.` },
      { values: [neg(pf)], text: pf.num < 0 ? `Värdet minskar (ff är under 1), så pf är negativ: ${pfText(pf)}.` : `Värdet ökar (ff är över 1), så pf är positiv: ${pfText(pf)}.` },
    ];
    return {
      prompt: `Förändringsfaktorn är ${fmt(ff)}. Vilken är den procentuella förändringen?`,
      note: MINUS_NOTE,
      inputs: [{ label: 'pf =', suffix: '%', answer: pf }],
      data: { ff },
      answer: pfText(pf),
      solution: [`ff = ${fmt(ff)} = ${fmt(all)} %. Efter är ${fmt(all)} % av före.`, `Förändringen är ${fmt(all)} % − 100 % = ${pfText(pf)}, ${kind}.`],
      solutionBubbles: fullBubbles(HUNDRED, all),
      mistakes: mistakes.filter((m) => !eq(m.values[0], pf)),
    };
  },
};

// ---------------------------------------------------------------- 5 Från före och efter

const BEFORE = [20, 25, 40, 50, 60, 80, 100, 120, 150, 200, 250, 300, 400, 500, 600, 800];
const FACTORS = ['0,25', '0,5', '0,6', '0,75', '0,8', '0,9', '1,1', '1,2', '1,25', '1,5', '1,75', '2', '2,5', '3'];

// Ett före och en förändringsfaktor där efter är ett heltal.
function changePair(rng, befores = BEFORE, factors = FACTORS) {
  for (;;) {
    const before = q(pick(rng, befores));
    const ff = D(pick(rng, factors));
    const after = mul(before, ff);
    if (isInt(after)) return { before, ff, after };
  }
}

function asked(base, key) {
  return { ...base, arrows: base.arrows.map((a) => ({ ff: null, pf: null, ski: null, [key]: '?' })) };
}

const foreEfter = {
  id: 'fore-efter',
  name: 'Från före och efter',
  generate(rng, variant) {
    if (variant < 2) {
      const { before, ff, after } = changePair(rng);
      const ski = sub(after, before);
      const pf = p100(sub(ff, ONE));
      const base = fullBubbles(before, after);
      const intro = `Ett pris ändras från ${kr(before)} till ${kr(after)}.`;
      if (variant === 0) {
        return {
          prompt: `${intro} Vilken är förändringsfaktorn?`,
          bubbles: asked(base, 'ff'),
          inputs: [{ label: 'ff =', suffix: '', answer: ff }],
          data: { before, after, ask: 'ff' },
          answer: fmt(ff),
          solution: [`ff = efter / före: \\(\\dfrac{${tex(after)}}{${tex(before)}} = ${tex(ff)}\\)`],
          solutionBubbles: base,
          mistakes: [{ values: [div(before, after)], text: 'Du delade före med efter. ff = efter / före.' }]
            .filter((m) => decimals(m.values[0]) !== null && !eq(m.values[0], ff)),
        };
      }
      return {
        prompt: `${intro} Vilken är den procentuella förändringen?`,
        note: MINUS_NOTE,
        bubbles: asked(base, 'pf'),
        inputs: [{ label: 'pf =', suffix: '%', answer: pf }],
        data: { before, after, ask: 'pf' },
        answer: pfText(pf),
        solution: [`ski = efter − före = \\(${tex(after)} - ${tex(before)} = ${tex(ski)}\\)`, `pf = ski / före: \\(\\dfrac{${tex(ski)}}{${tex(before)}} = ${tex(sub(ff, ONE))} = ${tex(pf)}\\,\\%\\)`],
        solutionBubbles: base,
        mistakes: [
          { values: [ski], text: `${fmt(ski)} kr är skillnaden. pf jämför skillnaden med före: ${fmt(ski)} / ${fmt(before)}.` },
          { values: [p100(div(ski, after))], text: 'Du jämförde med efter. pf jämförs alltid med före.' },
        ].filter((m) => decimals(m.values[0]) !== null && !eq(m.values[0], pf)),
      };
    }
    // Före och efter är själva procenttal: skillnaden är procentenheter, pf är fortfarande ski / före.
    let p1, ff, p2;
    do {
      p1 = q(pick(rng, [2, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60]));
      ff = D(pick(rng, ['0,5', '0,75', '0,8', '1,2', '1,25', '1,5', '2']));
      p2 = mul(p1, ff);
    } while (!isInt(p2) || p2.num > 100);
    const ski = sub(p2, p1);
    const pf = p100(sub(ff, ONE));
    const base = fullBubbles(p1, p2, '%');
    const askPf = rng() < 0.67;
    const what = pick(rng, ['Räntan', 'Arbetslösheten', 'Andelen elever som cyklar', 'Ett partis andel av rösterna']);
    const intro = `${what} ändras från ${fmt(p1)} % till ${fmt(p2)} %.`;
    const solution = [`ski = \\(${tex(p2)}\\,\\% - ${tex(p1)}\\,\\% = ${tex(ski, { plus: true })}\\) procentenheter.`, `pf = ski / före: \\(\\dfrac{${tex(ski)}}{${tex(p1)}} = ${tex(sub(ff, ONE))} = ${tex(pf)}\\,\\%\\)`];
    if (askPf) {
      return {
        prompt: `${intro} Vilken är den procentuella förändringen?`,
        note: MINUS_NOTE,
        bubbles: asked(base, 'pf'),
        inputs: [{ label: 'pf =', suffix: '%', answer: pf }],
        data: { before: p1, after: p2, ask: 'pf' },
        answer: pfText(pf),
        solution,
        solutionBubbles: base,
        mistakes: [{ values: [ski], text: `${fmt(ski, { plus: true })} är skillnaden i procentenheter. pf jämför skillnaden med före: ${fmt(absq(ski))} / ${fmt(p1)} = ${fmt(absq(pf))} %.` }]
          .filter((m) => !eq(m.values[0], pf)),
      };
    }
    return {
      prompt: `${intro} Hur stor är skillnaden i procentenheter?`,
      note: MINUS_NOTE,
      bubbles: asked(base, 'ski'),
      inputs: [{ label: 'ski =', suffix: 'procentenheter', answer: ski }],
      data: { before: p1, after: p2, ask: 'ski' },
      answer: `${fmt(ski, { plus: true })} procentenheter`,
      solution: solution.slice(0, 1),
      solutionBubbles: base,
      mistakes: [{ values: [pf], text: `${pfText(pf)} är den procentuella förändringen. Skillnaden är ${fmt(p2)} − ${fmt(p1)} = ${fmt(ski)} procentenheter.` }]
        .filter((m) => !eq(m.values[0], ski)),
    };
  },
};

// ---------------------------------------------------------------- 6 Nytt värde

const nyttVarde = {
  id: 'nytt-varde',
  name: 'Nytt värde',
  generate(rng, variant) {
    let before, ff, p = null;
    if (variant < 2) {
      const up = variant === 0;
      do {
        before = q(rng() < 0.5 ? 100 * randInt(rng, 1, 10) : 20 * randInt(rng, 2, 40));
        p = up ? pick(rng, [5, 10, 20, 25, 30, 50, 100]) : pick(rng, [10, 20, 25, 30, 40, 50, 75]);
        ff = pct(up ? 100 + p : 100 - p);
      } while (!isInt(mul(before, ff)));
    } else {
      ({ before, ff } = changePair(rng, [40, 50, 60, 80, 100, 120, 200, 250, 300, 400, 500, 600, 800]));
    }
    const after = mul(before, ff);
    const ski = sub(after, before);
    const base = fullBubbles(before, after);
    const up = ski.num > 0;
    const bubbles = {
      states: [{ caption: 'före', value: kr(before) }, { caption: 'efter', value: '?' }],
      arrows: [p === null ? { ff: fmt(ff), pf: null, ski: null } : { ff: null, pf: pfText(p100(sub(ff, ONE))), ski: null }],
    };
    const prompt = p === null
      ? `Ett pris på ${kr(before)} förändras med förändringsfaktorn ${fmt(ff)}. Vad blir det nya priset?`
      : `Ett pris på ${kr(before)} ${up ? 'höjs' : 'sänks'} med ${p} %. Vad blir det nya priset?`;
    const solution = p === null
      ? [`efter = före · ff: \\(${tex(before)} \\cdot ${tex(ff)} = ${tex(after)}\\)`]
      : [`${up ? 'Höjs' : 'Sänks'} priset med ${p} % blir det ${up ? `100 % + ${p} %` : `100 % − ${p} %`} = ${fmt(p100(ff))} %, så ff = ${fmt(ff)}.`, `efter = före · ff: \\(${tex(before)} \\cdot ${tex(ff)} = ${tex(after)}\\)`];
    const mistakes = p === null
      ? [{ values: [add(before, ff)], text: 'Förändringsfaktorn ska multipliceras med före, inte läggas till.' }]
      : [
        { values: [up ? add(before, q(p)) : sub(before, q(p))], text: `Du ${up ? 'lade till' : 'drog bort'} ${p} kr. Det är ${p} % av ${kr(before)} som ska ${up ? 'läggas till' : 'dras bort'}: ${kr(absq(ski))}.` },
        { values: [absq(ski)], text: `${kr(absq(ski))} är ${up ? 'höjningen' : 'sänkningen'}. Det nya priset är ${fmt(before)} ${up ? '+' : '−'} ${fmt(absq(ski))} = ${kr(after)}.` },
      ];
    return {
      prompt,
      bubbles,
      inputs: [{ label: 'efter =', suffix: 'kr', answer: after }],
      data: { before, ff },
      answer: kr(after),
      solution,
      solutionBubbles: base,
      mistakes: mistakes.filter((m) => !eq(m.values[0], after)),
    };
  },
};

// ---------------------------------------------------------------- 7 Det hela

const WHOLES = [100, 120, 150, 160, 200, 240, 250, 300, 400, 500, 600, 800, 1000];

const detHela = {
  id: 'det-hela',
  name: 'Det hela',
  generate(rng, variant) {
    let before, p, up;
    do {
      before = q(pick(rng, WHOLES));
      up = variant === 1 || (variant === 2 && rng() < 0.5);
      p = variant === 0 ? pick(rng, [10, 20, 25, 40, 50, 75])
        : variant === 1 ? pick(rng, [10, 20, 25, 50, 100])
          : pick(rng, [5, 10, 20, 25, 40, 50]);
    } while (!isInt(mul(before, pct(p))));
    const ff = pct(up ? 100 + p : 100 - p);
    const after = mul(before, ff);
    const ski = sub(after, before);
    const pf = p100(sub(ff, ONE));
    const base = fullBubbles(before, after);
    if (variant < 2) {
      const wrong = up ? mul(after, sub(ONE, pct(p))) : mul(after, add(ONE, pct(p)));
      return {
        prompt: `Efter en ${up ? 'höjning' : 'sänkning'} med ${p} % kostar en vara ${kr(after)}. Vad kostade den före ${up ? 'höjningen' : 'sänkningen'}?`,
        bubbles: { states: [{ caption: 'före', value: '?' }, { caption: 'efter', value: kr(after) }], arrows: [{ ff: null, pf: pfText(pf), ski: null }] },
        inputs: [{ label: 'före =', suffix: 'kr', answer: before }],
        data: { after, pf, ski: null },
        answer: kr(before),
        solution: [`Efter är ${fmt(p100(ff))} % av före, så ff = ${fmt(ff)} och efter = före · ff.`, `före = efter / ff: \\(${tex(after)} / ${tex(ff)} = ${tex(before)}\\)`],
        solutionBubbles: base,
        mistakes: [{ values: [wrong], text: `Du räknade ${p} % av ${kr(after)}, men procenten räknas på priset före. Kontroll: ${kr(wrong)} ${up ? 'höjt' : 'sänkt'} med ${p} % blir inte ${kr(after)}.` }]
          .filter((m) => decimals(m.values[0]) !== null && !eq(m.values[0], before)),
      };
    }
    return {
      prompt: `Ett pris ${up ? 'höjs' : 'sänks'} med ${kr(absq(ski))}, vilket är en ${up ? 'höjning' : 'sänkning'} med ${p} %. Vad var priset före?`,
      bubbles: { states: [{ caption: 'före', value: '?' }, { caption: 'efter', value: null }], arrows: [{ ff: null, pf: pfText(pf), ski: krPlus(ski) }] },
      inputs: [{ label: 'före =', suffix: 'kr', answer: before }],
      data: { after: null, pf, ski },
      answer: kr(before),
      solution: [`ski är ${p} % av före: före · ${fmt(pct(p))} = ${fmt(absq(ski))}.`, `före = ski / pf: \\(${tex(absq(ski))} / ${tex(pct(p))} = ${tex(before)}\\)`],
      solutionBubbles: base,
      mistakes: [{ values: [mul(absq(ski), pct(p))], text: `Du räknade ${p} % av ${kr(absq(ski))}. Det är ${kr(absq(ski))} som är ${p} % av före.` }]
        .filter((m) => !eq(m.values[0], before)),
    };
  },
};

// ---------------------------------------------------------------- 8 Upprepade förändringar

const STEP_FF = ['0,5', '0,6', '0,7', '0,8', '0,9', '1,1', '1,2', '1,3', '1,5', '2'];
const STEP_PF = [-50, -40, -30, -25, -20, -10, 10, 20, 25, 30, 50, 100];

function changeWord(pf) {
  return pf > 0 ? `ökar med ${pf} %` : `minskar med ${-pf} %`;
}

const upprepad = {
  id: 'upprepad',
  name: 'Upprepade förändringar',
  generate(rng, variant) {
    let f1, f2, p1, p2, total;
    do {
      if (variant === 0) {
        f1 = D(pick(rng, STEP_FF));
        f2 = D(pick(rng, STEP_FF));
      } else {
        p1 = pick(rng, STEP_PF);
        p2 = pick(rng, STEP_PF);
        f1 = pct(100 + p1);
        f2 = pct(100 + p2);
      }
      total = mul(f1, f2);
    } while (eq(total, ONE) || decimals(total) > 2); // högst två decimaler: 0,7 · 1,2 = 0,84, men inte 1,25 · 1,25
    const pfTotal = p100(sub(total, ONE));
    const start = HUNDRED;
    const mid = mul(start, f1);
    const end = mul(mid, f2);
    const value = (a) => `${fmt(a)} kr`;
    const arrow = (from, to) => ({ ff: fmt(div(to, from)), pf: pfText(p100(sub(div(to, from), ONE))), ski: krPlus(sub(to, from)) });
    const solutionBubbles = {
      states: [{ caption: 'start', value: value(start) }, { caption: 'sedan', value: value(mid) }, { caption: 'till sist', value: value(end) }],
      arrows: [arrow(start, mid), arrow(mid, end)],
    };
    const summed = variant === 0 ? sub(add(f1, f2), ONE) : pct(100 + p1 + p2);
    const factorsLine = variant === 0 ? '' : `En förändring som ${changeWord(p1)} har ff = ${fmt(f1)}, och en som ${changeWord(p2)} har ff = ${fmt(f2)}. `;
    const solution = [
      `${factorsLine}Den andra förändringen räknas på det nya värdet, så förändringsfaktorerna multipliceras: \\(${tex(f1)} \\cdot ${tex(f2)} = ${tex(total)}\\)`,
      ...(variant === 2 ? [`pf = ff − 1: \\(${tex(total)} - 1 = ${tex(sub(total, ONE))} = ${tex(pfTotal)}\\,\\%\\)`] : []),
      `Med ${fmt(start)} kr från början: ${fmt(start)} kr → ${fmt(mid)} kr → ${fmt(end)} kr.`,
    ];
    const addedText = variant === 0
      ? 'Du lade ihop förändringarna. Förändringsfaktorerna ska multipliceras.'
      : `Du lade ihop procenten. Den andra förändringen räknas på det nya värdet, så faktorerna multipliceras.`;
    if (variant === 0) {
      return {
        prompt: `Ett värde förändras först med förändringsfaktorn ${fmt(f1)} och sedan med förändringsfaktorn ${fmt(f2)}. Vilken är den totala förändringsfaktorn?`,
        inputs: [{ label: 'ff =', suffix: '', answer: total }],
        data: { f1, f2, ask: 'ff' },
        answer: fmt(total),
        solution,
        solutionBubbles,
        mistakes: [{ values: [summed], text: addedText }].filter((m) => !eq(m.values[0], total)),
      };
    }
    const what = `Ett pris ${changeWord(p1)} och ${p2 > 0 ? 'ökar' : 'minskar'} sedan med ${Math.abs(p2)} %.`;
    if (variant === 1) {
      return {
        prompt: `${what} Vilken är den totala förändringsfaktorn?`,
        inputs: [{ label: 'ff =', suffix: '', answer: total }],
        data: { f1, f2, ask: 'ff' },
        answer: fmt(total),
        solution,
        solutionBubbles,
        mistakes: [{ values: [summed], text: addedText }].filter((m) => !eq(m.values[0], total)),
      };
    }
    return {
      prompt: `${what} Vilken är den totala procentuella förändringen?`,
      note: MINUS_NOTE,
      inputs: [{ label: 'pf =', suffix: '%', answer: pfTotal }],
      data: { f1, f2, ask: 'pf' },
      answer: pfText(pfTotal),
      solution,
      solutionBubbles,
      mistakes: [{ values: [q(p1 + p2)], text: addedText }].filter((m) => !eq(m.values[0], pfTotal)),
    };
  },
};

// ---------------------------------------------------------------- 9 Koordinater

const GRID = { x: { min: -5, max: 5, step: 1 }, y: { min: -5, max: 5, step: 1 } };

function stepsText(x, y) {
  const along = x === 0 ? 'Punkten ligger på y-axeln, så x = 0.' : `Gå ${Math.abs(x)} steg åt ${x > 0 ? 'höger' : 'vänster'}: x = ${fmt(q(x))}.`;
  const up = y === 0 ? 'Punkten ligger på x-axeln, så y = 0.' : `Gå ${Math.abs(y)} steg ${y > 0 ? 'upp' : 'ned'}: y = ${fmt(q(y))}.`;
  return [`Börja i origo (0, 0). ${along}`, `${up} x står först: (${fmt(q(x))}, ${fmt(q(y))}).`];
}

const koordinater = {
  id: 'koordinater',
  name: 'Koordinater',
  generate(rng, variant) {
    let x, y;
    do {
      if (variant === 0) {
        x = randInt(rng, 1, 5);
        y = randInt(rng, 1, 5);
      } else if (variant === 1) {
        x = randInt(rng, -5, 5);
        y = randInt(rng, -5, 5);
        if (rng() < 0.25) (rng() < 0.5 ? (x = 0) : (y = 0));
      } else {
        x = randInt(rng, -5, 5);
        y = randInt(rng, -5, 5);
      }
    } while (x === y || (variant === 1 && x > 0 && y > 0) || (x === 0 && y === 0));
    const swapped = { point: [y, x], values: [q(y), q(x)], text: 'Du bytte plats på x och y. x-koordinaten (höger eller vänster) står först, sedan y (upp eller ned).' };
    if (variant < 2) {
      return {
        prompt: 'Vilka koordinater har punkten P?',
        chart: { chart: { ...GRID, points: [{ label: 'P', at: [x, y] }] }, place: false },
        inputs: [{ label: 'x =', suffix: '', answer: q(x) }, { label: 'y =', suffix: '', answer: q(y) }],
        data: { x, y, place: false },
        answer: `P = (${fmt(q(x))}, ${fmt(q(y))})`,
        solution: stepsText(x, y),
        mistakes: [swapped],
      };
    }
    return {
      prompt: `Sätt ut punkten (${fmt(q(x))}, ${fmt(q(y))}). Klicka på rätt ställe i koordinatsystemet.`,
      chart: { chart: GRID, place: true },
      inputs: [],
      point: [x, y],
      data: { x, y, place: true },
      answer: `(${fmt(q(x))}, ${fmt(q(y))})`,
      solution: stepsText(x, y),
      mistakes: [swapped],
    };
  },
};

// ---------------------------------------------------------------- 10 k och m ur en ritad linje

// Formeln y = kx + m som KaTeX: y = 3x − 2, y = −x + 1, y = 0,5x, y = 3.
export function formulaTex(k, m, { mFirst = false } = {}) {
  const kx = k.num === 0 ? '' : eq(k, ONE) ? 'x' : eq(k, neg(ONE)) ? '-x' : `${tex(k)}x`;
  if (mFirst && kx && m.num !== 0) return `y=${tex(m)}${kx.startsWith('-') ? kx : `+${kx}`}`;
  if (!kx) return `y=${tex(m)}`;
  if (m.num === 0) return `y=${kx}`;
  return `y=${kx}${m.num > 0 ? '+' : ''}${tex(m)}`;
}

const kOchM = {
  id: 'k-och-m',
  name: 'k och m ur en linje',
  generate(rng, variant) {
    let k, m;
    do {
      k = variant === 0 ? q(randInt(rng, 1, 3)) : variant === 1 ? q(-randInt(rng, 1, 3)) : pick(rng, [q(0), q(1, 2), q(-1, 2)]);
      m = q(randInt(rng, -3, 3));
    } while ((k.num === 0 && m.num === 0) || eq(k, m));
    const run = isInt(k) ? 1 : 2;
    const through = [[0, Number(m.num)], [run, Number(add(m, mul(k, q(run))).num)]];
    const stepText = k.num === 0
      ? 'Linjen är vågrät: den går varken upp eller ned, så k = 0.'
      : run === 2
        ? `Två steg åt höger går linjen ett steg ${k.num > 0 ? 'upp' : 'ned'}: k = ${fmt(k)}.`
        : `Ett steg åt höger går linjen ${Math.abs(k.num)} steg ${k.num > 0 ? 'upp' : 'ned'}: k = ${fmt(k)}.`;
    const mistakes = [{ values: [m, k], text: 'Du bytte plats på k och m. m är där linjen skär y-axeln, och k är hur mycket linjen går upp eller ned för varje steg åt höger.' }];
    if (k.num !== 0) mistakes.push({ values: [neg(k), m], text: k.num < 0 ? 'Linjen går nedåt från vänster till höger, så k är negativt.' : 'Linjen går uppåt från vänster till höger, så k är positivt.' });
    return {
      prompt: 'Linjen har formeln \\(y=kx+m\\). Vilka är \\(k\\) och \\(m\\)?',
      chart: { chart: { ...GRID, lines: [through] }, place: false },
      inputs: [{ label: 'k =', suffix: '', answer: k }, { label: 'm =', suffix: '', answer: m }],
      data: { through },
      answer: `k = ${fmt(k)} och m = ${fmt(m)}, alltså \\(${formulaTex(k, m)}\\)`,
      solution: [`Linjen skär y-axeln i ${fmt(m)}: m = ${fmt(m)}.`, stepText, `Formeln är \\(${formulaTex(k, m)}\\).`],
      mistakes,
    };
  },
};

// ---------------------------------------------------------------- 11 y-värdet ur en formel

const yUrFormel = {
  id: 'y-ur-formel',
  name: 'y-värdet ur en formel',
  generate(rng, variant) {
    let k, m, x, mFirst = false;
    do {
      if (variant === 0) {
        k = q(randInt(rng, 2, 9));
        m = q(randInt(rng, -9, 9));
        x = q(randInt(rng, 2, 9));
      } else if (variant === 1) {
        k = q(pick(rng, [2, 3, 4, 5, 6, -2, -3, -4]));
        m = q(randInt(rng, -9, 9));
        x = q(-randInt(rng, 1, 6));
      } else {
        mFirst = true;
        k = q(pick(rng, [2, 3, 4, 5, -2, -3, -4, -5]));
        m = q(randInt(rng, 2, 12));
        x = q(pick(rng, [-4, -3, -2, -1, 1, 2, 3, 4, 5, 6]));
      }
    } while (m.num === 0);
    const kx = mul(k, x);
    const y = add(kx, m);
    const formula = formulaTex(k, m, { mFirst });
    const insert = mFirst
      ? `${tex(m)}${k.num < 0 ? '-' : '+'}${tex(absq(k))}\\cdot ${texPar(x)}`
      : `${tex(k)}\\cdot ${texPar(x)}${m.num < 0 ? '-' : '+'}${tex(absq(m))}`;
    const middle = mFirst ? `${tex(m)}${kx.num < 0 ? '-' : '+'}${tex(absq(kx))}` : `${tex(kx)}${m.num < 0 ? '-' : '+'}${tex(absq(m))}`;
    const mistakes = [];
    if (mFirst) mistakes.push({ values: [mul(add(m, k), x)], text: `Multiplikation går före addition och subtraktion: räkna först ${fmt(absq(k))} · ${fmt(x)}.` });
    if (x.num < 0) mistakes.push({ values: [sub(m, kx)], text: `Se upp med tecknet: ${fmt(k)} · (${fmt(x)}) = ${fmt(kx)}.` });
    return {
      prompt: `\\(${formula}\\). Vad är y när \\(x=${tex(x)}\\)?`,
      inputs: [{ label: 'y =', suffix: '', answer: y }],
      data: { k, m, x },
      answer: fmt(y),
      solution: [`Sätt in \\(x=${tex(x)}\\): \\(y = ${insert} = ${middle} = ${tex(y)}\\)`],
      mistakes: mistakes.filter((mk) => !eq(mk.values[0], y)),
    };
  },
};

export const CATEGORIES = [procentDecimal, andel, procentAv, ffpf, foreEfter, nyttVarde, detHela, upprepad, koordinater, kOchM, yUrFormel];
export const CATEGORY_IDS = CATEGORIES.map((c) => c.id);
export const VARIANTS = 3;

export function categoryById(id) {
  const found = CATEGORIES.find((c) => c.id === id);
  if (!found) throw new RangeError(`Ingen kategori ${id}`);
  return found;
}

export function generate(id, rng, variant) {
  return { category: id, variant, ...categoryById(id).generate(rng, variant) };
}
