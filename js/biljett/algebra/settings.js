// Siffrorna att ändra när du har provat biljetten Algebra (biljett-algebra.html).
//
// PER_CATEGORY är antalet frågor i rad i varje kategori (med 3 kommer alla tre varianterna en gång, den enklaste
// först), TIME_SECONDS tiden för hela biljetten och MAX_MISTAKES hur många fel eleven får göra: efter ett tillåtet fel
// kommer en ny fråga av samma slag, och felet efter det sista tillåtna stoppar biljetten. Klarad = alla frågor rätt inom
// tiden. TIME_SECONDS är en uppskattning (2026-12-07): ungefär 10 s för ett värde, 20–30 s för att förenkla eller teckna,
// 45 s för en ekvation eller två parenteser, 75 s för ett ekvationssystem och 90 s för det farliga minustecknet. För att
// prova andra värden utan att ändra filen: biljett-algebra.html?per=1&tid=300&fel=0. Ett försök med andra värden än
// dessa sparas men räknas inte som klarad biljett.

export const PER_CATEGORY = 3;
export const TIME_SECONDS = 1500;
export const MAX_MISTAKES = 2;

// Var försöken och antalet övade frågor sparas i webbläsaren (via createStore).
export const RUNS_KEY = 'biljett.algebra.runs';
export const PRACTICED_KEY = 'biljett.algebra.practiced';
