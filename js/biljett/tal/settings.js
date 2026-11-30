// Siffrorna att ändra när du har provat biljetten Tal och räkning (biljett-tal.html).
//
// PER_CATEGORY är antalet frågor i rad i varje kategori (med 3 kommer alla tre varianterna en gång), TIME_SECONDS
// tiden för hela biljetten och MAX_MISTAKES hur många fel eleven får göra: efter ett tillåtet fel kommer en ny fråga
// av samma slag, och felet efter det sista tillåtna stoppar biljetten. Klarad = alla frågor rätt inom tiden. För att
// prova andra värden utan att ändra filen: biljett-tal.html?per=1&tid=120&fel=0. Ett försök med andra värden än dessa
// sparas men räknas inte som klarad biljett.

export const PER_CATEGORY = 3;
export const TIME_SECONDS = 660;
export const MAX_MISTAKES = 2;

// Var försöken och antalet övade frågor sparas i webbläsaren (via createStore).
export const RUNS_KEY = 'biljett.tal.runs';
export const PRACTICED_KEY = 'biljett.tal.practiced';
