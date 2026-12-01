// En biljett och en omgång Öva, utan tid och utan DOM: sidan säger när tiden är slut (timeout).
//
// Biljetten: kategorierna i ordning, per frågor i rad i varje kategori med olika varianter. Eleven får göra
// maxMistakes fel: efter ett tillåtet fel kommer en ny fråga av samma slag (samma kategori och variant, nya tal), så
// att varje kategori ändå klaras med alla sina frågor rätt, och felet efter det sista tillåtna stoppar allt.
// Öva: de valda kategorierna i ordning, en fråga i taget utan slut, och ett fel stoppar ingenting.

import { shuffle } from '../representationer/random.js';
import { VARIANTS, generate as generateProblem } from './categories.js';
import { checkAnswer } from './check.js';

// Varianterna för en kategori: olika så långt det går (med 3 i rad alla tre en gång, i slumpad ordning).
export function variantPlan(per, rng, variants = VARIANTS) {
  const plan = [];
  while (plan.length < per) plan.push(...shuffle([...Array(variants).keys()], rng));
  return plan.slice(0, per);
}

// Hela biljetten som en lista: [{ category, variant }, …] i kategoriordning. Med ordered kommer varianterna i sin
// ordning, 0, 1, 2 (Tal och räkning: den enklaste först), annars i slumpad ordning.
export function ticketPlan(categories, per, rng, ordered = false) {
  const plan = () => (ordered ? [...Array(per).keys()].map((i) => i % VARIANTS) : variantPlan(per, rng));
  return categories.flatMap((category) => plan().map((variant) => ({ category, variant })));
}

export function createTicket({ categories, per, rng, maxMistakes = 0, generate = generateProblem, orderedVariants = false }) {
  const plan = ticketPlan(categories, per, rng, orderedVariants);
  let index = 0;
  let mistakes = 0;
  let status = 'playing'; // 'playing', 'passed', 'failed', 'timeout'
  let failure = null;
  const draw = () => generate(plan[index].category, rng, plan[index].variant);
  let current = draw();

  return {
    total: plan.length,
    maxMistakes,
    mistakes: () => mistakes,
    current: () => current,
    index: () => index,
    status: () => status,
    failure: () => failure,
    // Hur många kategorier som är helt klara.
    categoriesDone: () => Math.floor(index / per),
    categoryIndex: () => Math.min(categories.length - 1, Math.floor(index / per)),

    // null när svaret inte räknas (tomt, inte ett tal, eller biljetten är slut). Ett fel ger stopped: true när det
    // stoppar biljetten; ett tillåtet fel byter frågan mot en ny av samma slag.
    answer(given) {
      if (status !== 'playing') return null;
      const { complete, correct } = checkAnswer(current, given);
      if (!complete) return null;
      if (!correct) {
        mistakes++;
        if (mistakes > maxMistakes) {
          status = 'failed';
          failure = { problem: current, given, index };
          return { correct: false, stopped: true };
        }
        current = draw();
        return { correct: false, stopped: false };
      }
      index++;
      if (index === plan.length) status = 'passed';
      else current = draw();
      return { correct: true };
    },

    timeout() {
      if (status === 'playing') status = 'timeout';
    },
  };
}

export function createPractice({ categories, rng, generate = generateProblem }) {
  let position = 0;
  let answered = false;
  let correct = 0;
  let wrong = 0;
  const draw = () => generate(categories[position % categories.length], rng, Math.floor(rng() * 3));
  let current = draw();

  return {
    current: () => current,
    tally: () => ({ correct, wrong }),
    answer(given) {
      if (answered) return null;
      const result = checkAnswer(current, given);
      if (!result.complete) return null;
      answered = true;
      if (result.correct) correct++;
      else wrong++;
      return { correct: result.correct };
    },
    next() {
      position++;
      answered = false;
      current = draw();
    },
  };
}
