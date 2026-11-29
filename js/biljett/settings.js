// Siffrorna att ändra när du har provat biljetten.
//
// PER_CATEGORY är antalet frågor i rad i varje kategori (med 3 kommer alla tre varianterna en gång) och TIME_SECONDS
// tiden för hela biljetten. Klarad = alla frågor rätt inom tiden. För att prova andra värden utan att ändra filen:
// biljett.html?per=1&tid=120. Ett försök med andra värden än dessa sparas men räknas inte som klarad biljett.

export const PER_CATEGORY = 3;
export const TIME_SECONDS = 330;

const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

export function settingsFrom(search = '') {
  const params = new URLSearchParams(search);
  const read = (name, fallback, lo, hi) => {
    const n = Number.parseInt(params.get(name) ?? '', 10);
    return Number.isFinite(n) ? clamp(n, lo, hi) : fallback;
  };
  const per = read('per', PER_CATEGORY, 1, 6);
  const seconds = read('tid', TIME_SECONDS, 30, 1800);
  return { per, seconds, official: per === PER_CATEGORY && seconds === TIME_SECONDS };
}
