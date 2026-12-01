// Biljetten Tal och räkning: tretton kategorier, viktigast och enklast först (ändrat 2026-12-01 efter lärarens
// genomgång), eftersom en elev som gör fel börjar om och de första kategorierna därför övas mest. Varje kategori har tre
// varianter (generate(rng, variant), variant 0–2), den enklaste först; i biljetten kommer de i den ordningen. Bråk,
// blandad form och tid står först av bråkkategorierna, eftersom de andra svarar i blandad form när svaret är över 1.
//
// En fråga har kind och answerValue (se forms.js), prompt, note, answer (HTML), solution (rader HTML), mistakes och
// data: frågans tal, med data.expr = frågans uttryck i ASCII så att testerna kan räkna om svaret med parseExpr.

import { decimaltal, negativa, rakneordning, rotenUr } from './rakna.js';
import { brakDel, brakPlus, brakTid } from './brak.js';
import { grundpotensform, negativExponent, potenser, talmangder } from './potenser.js';
import { fart, prefix } from './enheter.js';

export const CATEGORIES = [rakneordning, negativa, rotenUr, talmangder, decimaltal, potenser, negativExponent, grundpotensform, brakTid, brakDel, brakPlus, prefix, fart];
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
