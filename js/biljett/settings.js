// Siffrorna att ändra när du har provat biljetten.
//
// PER_CATEGORY är antalet frågor i rad i varje kategori (med 3 kommer alla tre varianterna en gång), TIME_SECONDS
// tiden för hela biljetten och MAX_MISTAKES hur många fel eleven får göra: efter ett tillåtet fel kommer en ny fråga
// av samma slag, och felet efter det sista tillåtna stoppar biljetten. Klarad = alla frågor rätt inom tiden. För att
// prova andra värden utan att ändra filen: biljett.html?per=1&tid=120&fel=0. Ett försök med andra värden än dessa
// sparas men räknas inte som klarad biljett.

export const PER_CATEGORY = 3;
export const TIME_SECONDS = 540;
export const MAX_MISTAKES = 2;

const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

// defaults är biljettens egna värden (Tal och räkning har andra än Samband och förändring).
export function settingsFrom(search = '', defaults = { per: PER_CATEGORY, seconds: TIME_SECONDS, mistakes: MAX_MISTAKES }) {
  const params = new URLSearchParams(search);
  const read = (name, fallback, lo, hi) => {
    const n = Number.parseInt(params.get(name) ?? '', 10);
    return Number.isFinite(n) ? clamp(n, lo, hi) : fallback;
  };
  const per = read('per', defaults.per, 1, 6);
  const seconds = read('tid', defaults.seconds, 30, 1800);
  const mistakes = read('fel', defaults.mistakes, 0, 5);
  return { per, seconds, mistakes, official: per === defaults.per && seconds === defaults.seconds && mistakes === defaults.mistakes };
}
