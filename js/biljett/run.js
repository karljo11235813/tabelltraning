// En biljett och en omgång Öva, utan tid och utan DOM: sidan säger när tiden är slut (timeout).
//
// Biljetten: kategorierna i ordning, per frågor i rad i varje kategori med olika varianter, och första felet stoppar
// allt. Öva: de valda kategorierna i ordning, en fråga i taget utan slut, och ett fel stoppar ingenting.

import { shuffle } from '../representationer/random.js';
import { VARIANTS, generate as generateProblem } from './categories.js';
import { checkAnswer } from './check.js';

// Varianterna för en kategori: olika så långt det går (med 3 i rad alla tre en gång, i slumpad ordning).
export function variantPlan(per, rng, variants = VARIANTS) {
  const plan = [];
  while (plan.length < per) plan.push(...shuffle([...Array(variants).keys()], rng));
  return plan.slice(0, per);
}

// Hela biljetten som en lista: [{ category, variant }, …] i kategoriordning.
export function ticketPlan(categories, per, rng) {
  return categories.flatMap((category) => variantPlan(per, rng).map((variant) => ({ category, variant })));
}

export function createTicket({ categories, per, rng, generate = generateProblem }) {
  const plan = ticketPlan(categories, per, rng);
  let index = 0;
  let status = 'playing'; // 'playing', 'passed', 'failed', 'timeout'
  let failure = null;
  const draw = () => generate(plan[index].category, rng, plan[index].variant);
  let current = draw();

  return {
    total: plan.length,
    current: () => current,
    index: () => index,
    status: () => status,
    failure: () => failure,
    // Hur många kategorier som är helt klara.
    categoriesDone: () => Math.floor(index / per),
    categoryIndex: () => Math.min(categories.length - 1, Math.floor(index / per)),

    // null när svaret inte räknas (tomt, inte ett tal, eller biljetten är slut).
    answer(given) {
      if (status !== 'playing') return null;
      const { complete, correct } = checkAnswer(current, given);
      if (!complete) return null;
      if (!correct) {
        status = 'failed';
        failure = { problem: current, given, index };
        return { correct: false };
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
