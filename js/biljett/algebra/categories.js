// Biljetten Algebra: tretton kategorier, enklast och viktigast först, eftersom en elev som gör fel börjar om och de
// första kategorierna därför övas mest. Teckna uttryck och Teckna ekvation står tidigt för läsförståelsens skull, och
// Farligt minustecken står sist, eftersom det är det svåraste steget på arbetsbladet om distributiva lagen. Varje
// kategori har tre varianter (generate(rng, variant), variant 0–2), den enklaste först; i biljetten kommer de i den
// ordningen. Design: docs/superpowers/specs/2026-12-07-provbiljett-algebra-design.md.
//
// En fråga har kind (se forms.js och algebra-forms.js), prompt, answer (HTML), solution (rader HTML), mistakes och data:
// frågans tal och uttryck, så att testerna kan räkna om facit utan generatorn.

import { samlaTermer, tecknaUttryck, varde } from './uttryck.js';
import { farligtMinus, minusParentes, multipliceraIn, tvaParenteser } from './distributiva.js';
import { andragrad, ekvationer, ekvationssystem, tecknaEkvation } from './ekvationer.js';
import { talfoljder } from './talfoljder.js';
import { forandringsfaktor } from './procent.js';

export const CATEGORIES = [varde, tecknaUttryck, samlaTermer, multipliceraIn, minusParentes, ekvationer, tecknaEkvation, tvaParenteser,
  andragrad, talfoljder, forandringsfaktor, ekvationssystem, farligtMinus];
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
