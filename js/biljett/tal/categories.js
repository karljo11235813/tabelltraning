// Biljetten Tal och räkning: tretton kategorier i den ordning de kommer i biljetten, ungefär i slutprovens ordning
// (matteprov/tal_och_rakning/slutprov_A–E). Varje kategori har tre varianter (generate(rng, variant), variant 0–2)
// som prövar var sin sida på samma nivå, med tal som går att räkna utan miniräknare.
//
// En fråga har kind och answerValue (se forms.js), prompt, note, answer (HTML), solution (rader HTML), mistakes och
// data: frågans tal, med data.expr = frågans uttryck i ASCII så att testerna kan räkna om svaret med parseExpr.

import { decimaltal, negativa, rakneordning, rotenUr } from './rakna.js';
import { brakDel, brakPlus, brakTid } from './brak.js';
import { grundpotensform, negativExponent, potenser, talmangder } from './potenser.js';
import { fart, prefix } from './enheter.js';

export const CATEGORIES = [negativa, rakneordning, decimaltal, rotenUr, brakPlus, brakDel, brakTid, talmangder, potenser, negativExponent, grundpotensform, prefix, fart];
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
