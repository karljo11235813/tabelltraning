// Biljetterna som motorn kan köra. Varje biljett ger sina kategorier, sin generator, sina siffror (settings.js) och
// sina nycklar i webbläsaren (history.js). Sidan väljer biljett med <body data-ticket="…">; utan det gäller
// Samband och förändring.

import { CATEGORIES, generate } from './categories.js';
import { MAX_MISTAKES, PER_CATEGORY, TIME_SECONDS } from './settings.js';
import { PRACTICED_KEY, RUNS_KEY } from './history.js';
import * as tal from './tal/categories.js';
import * as talSettings from './tal/settings.js';
import * as algebra from './algebra/categories.js';
import * as algebraSettings from './algebra/settings.js';

export const CHAPTERS = {
  samband: {
    id: 'samband',
    categories: CATEGORIES,
    generate,
    defaults: { per: PER_CATEGORY, seconds: TIME_SECONDS, mistakes: MAX_MISTAKES },
    keys: { runs: RUNS_KEY, practiced: PRACTICED_KEY },
  },
  tal: {
    id: 'tal',
    categories: tal.CATEGORIES,
    generate: tal.generate,
    orderedVariants: true,
    defaults: { per: talSettings.PER_CATEGORY, seconds: talSettings.TIME_SECONDS, mistakes: talSettings.MAX_MISTAKES },
    keys: { runs: talSettings.RUNS_KEY, practiced: talSettings.PRACTICED_KEY },
  },
  algebra: {
    id: 'algebra',
    categories: algebra.CATEGORIES,
    generate: algebra.generate,
    orderedVariants: true,
    defaults: { per: algebraSettings.PER_CATEGORY, seconds: algebraSettings.TIME_SECONDS, mistakes: algebraSettings.MAX_MISTAKES },
    keys: { runs: algebraSettings.RUNS_KEY, practiced: algebraSettings.PRACTICED_KEY },
  },
};

export function chapterFor(name) {
  return CHAPTERS[name] ?? CHAPTERS.samband;
}
