// Studieguiden för kapitel 3, Algebra (studieguide-algebra.html). Allt som står på sidan står här: ändra den här filen,
// inte sidan.
//
// Ett nytt dokument (arbetsblad, övningsprov): lägg en rad i documents med
//   { id: 'kort-namn', group: 'arbetsblad', title: 'Titel', file: 'filnamn utan .html/.pdf', desc: 'En mening.' }
// där filen finns som HTML och PDF i matteprov/algebra/. Fler filer till samma dokument (till exempel ett bildspel)
// står i extras: [{ label: 'Bildspel (PowerPoint)', file: 'filnamn.pptx' }], och kopieras också. Kör sedan node tools/studieguide/kopiera.mjs, som kopierar dem
// (och bilderna de använder) till tabelltraning/studieguide/algebra/. group är 'larandemal', 'ovningsprov' eller
// 'arbetsblad'.
//
// En vecka: { year, week, title, text, docs: ['id', …] } med id:n ur documents, och off: true för ett lov. Datumen
// räknas fram ur veckan. Veckorna står i ordning.
//
// Publicera aldrig något från matteprov/algebra/underlag_matematikxyz/ och aldrig slutprovet: Matematik XYZ länkas i
// links, och testerna kontrollerar det.

export const ALGEBRA = {
  id: 'algebra',
  title: 'Studieguide: Algebra',
  subtitle: 'Kapitel 3 · Åk 9',
  // Var kopiorna ligger på sidan (från tabelltraning/) och var originalen ligger (från repo-roten).
  folder: 'studieguide/algebra/',
  source: 'matteprov/algebra/',

  test: { text: 'Provet i algebra är tisdag 2 februari (preliminärt).' },
  ticket: {
    title: 'Biljett: Algebra',
    href: 'biljett-algebra.html',
    text: 'Klara biljetten innan du skriver provet. Du kan öva på den så ofta du vill.',
  },

  documents: [
    { id: 'larandemal', group: 'larandemal', title: 'Lärandemål i algebra', file: 'larandemal_algebra_ak9', desc: 'Vad du ska kunna i kapitlet, med exempel, nivåer och nyckelord.' },
    {
      id: 'ovningsprov1A', group: 'ovningsprov', title: 'Övningsprov 1A', file: 'ovningsprov1A_algebra',
      extras: [{ label: 'English', file: 'ovningsprov1A_algebra_en.html' }, { label: 'English PDF', file: 'ovningsprov1A_algebra_en.pdf' }],
    },
    {
      id: 'ovningsprov2A', group: 'ovningsprov', title: 'Övningsprov 2A', file: 'ovningsprov2A_algebra',
      extras: [{ label: 'English', file: 'ovningsprov2A_algebra_en.html' }, { label: 'English PDF', file: 'ovningsprov2A_algebra_en.pdf' }],
    },
    { id: 'ovningsprov3A', group: 'ovningsprov', title: 'Övningsprov 3A', file: 'ovningsprov3A_algebra' },
    { id: 'ovningsprov4A', group: 'ovningsprov', title: 'Övningsprov 4A', file: 'ovningsprov4A_algebra' },
    { id: 'ovningsprov1B', group: 'ovningsprov', title: 'Övningsprov 1B', file: 'ovningsprov1B_algebra' },
    { id: 'ovningsprov2B', group: 'ovningsprov', title: 'Övningsprov 2B', file: 'ovningsprov2B_algebra' },
    { id: 'ovningsprov3B', group: 'ovningsprov', title: 'Övningsprov 3B', file: 'ovningsprov3B_algebra' },
    { id: 'ovningsprov4B', group: 'ovningsprov', title: 'Övningsprov 4B', file: 'ovningsprov4B_algebra' },
    {
      id: 'distributiva', group: 'arbetsblad', title: 'Distributiva lagen', file: 'distributiva_lagen', desc: 'Förenkla, multiplicera in i parenteser och multiplicera två parenteser.',
      extras: [{ label: 'Bildspel (PowerPoint)', file: 'distributiva_lagen_slides.pptx' }],
    },
    { id: 'balansmetoden', group: 'arbetsblad', title: 'Balansmetoden', file: 'balansmetoden', desc: 'Ekvationer, formler, text till ekvation, ålder, procent och utmaningar.' },
    { id: 'talfoljder', group: 'arbetsblad', title: 'Talföljder', file: 'talfoljder', desc: 'Linjära talföljder och formeln för det n:te talet. Repetition: talföljderna har vi redan gått igenom.' },
  ],

  // Boken, Matematik Z, kapitel 3: delkapitlen med sidor och en film var, och de extra sidorna sist.
  book: {
    title: 'Boken: Matematik Z',
    intro: 'Vad ska jag plugga på?',
    chapters: [
      { nr: '3.1', title: 'Uttryck och mönster (talföljder)', pages: 's. 124–129', video: 'https://www.youtube.com/watch?v=3lQsJzxGRmM&feature=youtu.be' },
      { nr: '3.2', title: 'Förenkling av uttryck', pages: 's. 130–135', video: 'https://www.youtube.com/watch?v=8DMn6KLZSfU&feature=youtu.be' },
      { nr: '3.3', title: 'Ekvationer (balansmetoden)', pages: 's. 136–141', video: 'https://www.youtube.com/watch?v=CSf1zJSmJEQ&list=PLsoSX3GymcNFCqZVXj5naVrwkpsrg3U2O&index=76' },
      { nr: '3.4', title: 'Procent och ekvationer', pages: 's. 142–146', video: 'https://www.youtube.com/watch?v=NKZmYvXPjsw&feature=youtu.be' },
      { nr: '3.5', title: 'Proportion', pages: 's. 147–152', video: 'https://www.youtube.com/watch?v=hjS8RMFP_Pg&list=PLsoSX3GymcNFCqZVXj5naVrwkpsrg3U2O&index=78' },
      { nr: '3.6', title: 'Ekvationssystem', pages: 's. 153–161', video: 'https://www.youtube.com/watch?v=YMDRcC3CfF0&list=PLsoSX3GymcNFCqZVXj5naVrwkpsrg3U2O&index=80&t=0s' },
    ],
    extra: [
      { title: 'Blandade uppgifter', pages: 's. 159–161' },
      { title: 'Utvecklasidan', pages: 's. 162' },
    ],
  },

  links: [
    {
      title: 'Begreppslista, kapitel 3 (Matematik XYZ)',
      href: 'https://www.matematikxyz.com/larare/ewExternalFiles/Z%20Kap%203%20Begreppslista%20v-1.pdf',
      desc: 'Begreppen i kapitlet. Öppnas hos Matematik XYZ.',
    },
  ],

  // Arbetsblad i algebra från läromedlet Matematik XYZ (Liber), åk 7–9, länkade på matematikxyz.com och aldrig
  // kopierade hit (upphovsrätt). Länkarna är tagna från https://www.matematikxyz.com/larare/Arbetsblad.html.
  xyz: {
    title: 'Arbetsblad från Matematik XYZ',
    intro: 'Fler arbetsblad i algebra från läromedlet Matematik XYZ, från åk 7 till åk 9. Bladen öppnas hos Matematik XYZ.',
    groups: [
      { title: 'Åk 7 · Matematik X', sheets: [
        { code: 'X 048', title: "Algebraiska uttryck 1", href: 'https://www.matematikxyz.com/larare/ewExternalFiles/X%20AB%20048%20Algebraiska%20uttryck%201%20v-1.pdf' },
        { code: 'X 049', title: "Värdet av uttryck", href: 'https://www.matematikxyz.com/larare/ewExternalFiles/X%20AB%20049%20Vardet%20av%20uttryck%20v-1.pdf' },
        { code: 'X 050', title: "Mönster 1", href: 'https://www.matematikxyz.com/larare/ewExternalFiles/X%20AB%20050%20Monster%201%20v-1.pdf' },
        { code: 'X 051', title: "Mönster 2", href: 'https://www.matematikxyz.com/larare/ewExternalFiles/X%20AB%20051%20Monster%202%20v-1.pdf' },
        { code: 'X 052', title: "Algebraiska uttryck 2", href: 'https://www.matematikxyz.com/larare/ewExternalFiles/X%20AB%20052%20Algebraiska%20uttryck%202%20v-1.pdf' },
        { code: 'X 053', title: "Ekvationer - balansmetoden", href: 'https://www.matematikxyz.com/larare/ewExternalFiles/X%20AB%20053%20Ekvationer%20-%20balansmetoden%20v-1.pdf' },
        { code: 'X 054', title: "Teckna ekvationer 1", href: 'https://www.matematikxyz.com/larare/ewExternalFiles/X%20AB%20054%20Teckna%20ekvationer%201%20v-1.pdf' },
        { code: 'X 055', title: "Teckna ekvationer 2", href: 'https://www.matematikxyz.com/larare/ewExternalFiles/X%20AB%20055%20Teckna%20ekvationer%202%20v-3.pdf' },
        { code: 'X 056', title: "Ekvationer med obekanta i båda leden", href: 'https://www.matematikxyz.com/larare/ewExternalFiles/X%20AB%20056%20Ekvationer%20med%20obekanta%20i%20bada%20leden%20v-1.pdf' },
        { code: 'X 057', title: "Teckna ekvationer 3", href: 'https://www.matematikxyz.com/larare/ewExternalFiles/X%20AB%20057%20Teckna%20ekvationer%203%20v-1.pdf' },
        { code: 'X 058', title: "Vi repeterar 3", href: 'https://www.matematikxyz.com/larare/ewExternalFiles/X%20AB%20058%20Vi%20repeterar%203%20v-3.pdf' },
        { code: 'X 059', title: "Vi repeterar 4", href: 'https://www.matematikxyz.com/larare/ewExternalFiles/X%20AB%20059%20Vi%20repeterar%204%20v-3.pdf' },
      ] },
      { title: 'Åk 8 · Matematik Y', sheets: [
        { code: 'Y 52', title: "Uttryck med variabler", href: 'https://www.matematikxyz.com/larare/ewExternalFiles/Y%20AB%2052%20Uttryck%20med%20variabler%20v-1.pdf' },
        { code: 'Y 53', title: "Förenkling av uttryck", href: 'https://www.matematikxyz.com/larare/ewExternalFiles/Y%20AB%2053%20Forenkling%20av%20uttryck%20v-1.pdf' },
        { code: 'Y 54', title: "Mönster (I)", href: 'https://www.matematikxyz.com/larare/ewExternalFiles/Y%20AB%2054%20Monster%20%28I%29%20v-1.pdf' },
        { code: 'Y 55', title: "Mönster (II)", href: 'https://www.matematikxyz.com/larare/ewExternalFiles/Y%20AB%2055%20Monster%20%28II%29%20v-1.pdf' },
        { code: 'Y 56', title: "Mönster (III)", href: 'https://www.matematikxyz.com/larare/ewExternalFiles/Y%20AB%2056%20Monster%20%28III%29%20v-2.pdf' },
        { code: 'Y 57', title: "Förenkla uttryck (I)", href: 'https://www.matematikxyz.com/larare/ewExternalFiles/Y%20AB%2057%20Forenkla%20uttryck%20%28I%29%20v-1.pdf' },
        { code: 'Y 58', title: "Förenkla uttryck (II)", href: 'https://www.matematikxyz.com/larare/ewExternalFiles/Y%20AB%2058%20Forenkla%20uttryck%20%28II%29%20v-1.pdf' },
        { code: 'Y 59', title: "Vilket svar är rätt (I)", href: 'https://www.matematikxyz.com/larare/ewExternalFiles/Y%20AB%2059%20Vilket%20svar%20ar%20ratt%20%28I%29%20v-1.pdf' },
        { code: 'Y 60', title: "Multiplikation av parentes", href: 'https://www.matematikxyz.com/larare/ewExternalFiles/Y%20AB%2060%20Multiplikation%20av%20parentes%20v-1.pdf' },
        { code: 'Y 61', title: "Vilket svar är rätt (II)", href: 'https://www.matematikxyz.com/larare/ewExternalFiles/Y%20AB%2061%20Vilket%20svar%20ar%20ratt%20%28II%29%20v-1.pdf' },
        { code: 'Y 62', title: "Uttryck med potenser (I)", href: 'https://www.matematikxyz.com/larare/ewExternalFiles/Y%20AB%2062%20Uttryck%20med%20potenser%20%28I%29%20v-1.pdf' },
        { code: 'Y 63', title: "Uttryck med potenser (II)", href: 'https://www.matematikxyz.com/larare/ewExternalFiles/Y%20AB%2063%20Uttryck%20med%20potenser%20%28II%29%20v-1.pdf' },
        { code: 'Y 64', title: "Ekvationer - Huvudräkning", href: 'https://www.matematikxyz.com/larare/ewExternalFiles/Y%20AB%2064%20Ekvationer%20%E2%80%93%20Huvudrakning%20v-1.pdf' },
        { code: 'Y 65', title: "Ekvationer - Balansmetoden", href: 'https://www.matematikxyz.com/larare/ewExternalFiles/Y%20AB%2065%20Ekvationer%20%E2%80%93%20Balansmetoden%20v-1.pdf' },
        { code: 'Y 66', title: "Ekvationer - Askar och stickor", href: 'https://www.matematikxyz.com/larare/ewExternalFiles/Y%20AB%2066%20Ekvationer%20%E2%80%93%20Askar%20och%20stickor%20v-1.pdf' },
        { code: 'Y 67', title: "Obekanta i båda leden", href: 'https://www.matematikxyz.com/larare/ewExternalFiles/Y%20AB%2067%20Obekanta%20i%20bada%20leden%20v-1.pdf' },
        { code: 'Y 68', title: "Ekvationer med parenteser", href: 'https://www.matematikxyz.com/larare/ewExternalFiles/Y%20AB%2068%20Ekvationer%20med%20parenteser%20v-1.pdf' },
        { code: 'Y 69', title: "Teckna ekvationer (I)", href: 'https://www.matematikxyz.com/larare/ewExternalFiles/Y%20AB%2069%20Teckna%20ekvatioenr%20%28I%29%20v-1.pdf' },
        { code: 'Y 70', title: "Teckna ekvationer (II)", href: 'https://www.matematikxyz.com/larare/ewExternalFiles/Y%20AB%2070%20Teckna%20ekvationer%20%28II%29%20v-1.pdf' },
        { code: 'Y 71', title: "Vi repeterar 07", href: 'https://www.matematikxyz.com/larare/ewExternalFiles/Y%20AB%2071%20Vi%20repeterar%207%20v-1.pdf' },
        { code: 'Y 72', title: "Vi repeterar 08", href: 'https://www.matematikxyz.com/larare/ewExternalFiles/Y%20AB%2072%20Vi%20repeterar%208%20v-1.pdf' },
      ] },
      { title: 'Åk 9 · Matematik Z', sheets: [
        { code: 'Z 36', title: "Algebraiska uttryck", href: 'https://www.matematikxyz.com/larare/ewExternalFiles/Z%20AB%2036%20Algebraiska%20uttryck%20v-1.pdf' },
        { code: 'Z 37', title: "Teckna uttryck", href: 'https://www.matematikxyz.com/larare/ewExternalFiles/Z%20AB%2037%20Teckna%20uttryck%20v-2.pdf' },
        { code: 'Z 38', title: "Din ålder och din familj", href: 'https://www.matematikxyz.com/larare/ewExternalFiles/Z%20AB%2038%20Din%20alder%20och%20din%20familj%20v-1.pdf' },
        { code: 'Z 39', title: "Vilken förenkling är rätt", href: 'https://www.matematikxyz.com/larare/ewExternalFiles/Z%20AB%2039%20Vilken%20forenkling%20ar%20ratt%20v-1.pdf' },
        { code: 'Z 40', title: "Förenkling av uttryck", href: 'https://www.matematikxyz.com/larare/ewExternalFiles/Z%20AB%2040%20Forenkling%20av%20uttryck%20v-1.pdf' },
        { code: 'Z 41', title: "Teckna uttryck och förenkla", href: 'https://www.matematikxyz.com/larare/ewExternalFiles/Z%20AB%2041%20Teckna%20uttryck%20och%20forenkla%20v-1.pdf' },
        { code: 'Z 42', title: "Ekvationer (I)", href: 'https://www.matematikxyz.com/larare/ewExternalFiles/Z%20AB%2042%20Ekvationer%20%28I%29%20v-1.pdf' },
        { code: 'Z 43', title: "Ekvationer (II)", href: 'https://www.matematikxyz.com/larare/ewExternalFiles/Z%20AB%2043%20Ekvationer%20%28II%29%20v-2.pdf' },
        { code: 'Z 44', title: "Ekvationer (III)", href: 'https://www.matematikxyz.com/larare/ewExternalFiles/Z%20AB%2044%20Ekvationer%20%28III%29%20v-1.pdf' },
        { code: 'Z 45', title: "Teckna uttryck med procent", href: 'https://www.matematikxyz.com/larare/ewExternalFiles/Z%20AB%2045%20Teckna%20uttryck%20med%20procent%20v-1.pdf' },
        { code: 'Z 46', title: "Teckna ekvationer med procent", href: 'https://www.matematikxyz.com/larare/ewExternalFiles/Z%20AB%2046%20Teckna%20ekvationer%20med%20procent%20v-1.pdf' },
        { code: 'Z 47', title: "Proportion", href: 'https://www.matematikxyz.com/larare/ewExternalFiles/Z%20AB%2047%20Proportioner%20v-1.pdf' },
        { code: 'Z 48', title: "Teckna ekvationer", href: 'https://www.matematikxyz.com/larare/ewExternalFiles/Z%20AB%2048%20Teckna%20ekvationer%20v-2.pdf' },
        { code: 'Z 49', title: "Grafisk metod", href: 'https://www.matematikxyz.com/larare/ewExternalFiles/Z%20AB%2049%20Grafisk%20metod%20v-1.pdf' },
        { code: 'Z 50', title: "Ersättningsmetoden", href: 'https://www.matematikxyz.com/larare/ewExternalFiles/Z%20AB%2050%20Ersattningsmetoden%20v-1.pdf' },
        { code: 'Z 51', title: "Vi repeterar 05", href: 'https://www.matematikxyz.com/larare/ewExternalFiles/Z%20AB%2051%20Vi%20repeterar%205%20v-2.pdf' },
        { code: 'Z 52', title: "Vi repeterar 06", href: 'https://www.matematikxyz.com/larare/ewExternalFiles/Z%20AB%2052%20Vi%20repeterar%206%20v-1.pdf' },
        { code: 'Z 57', title: "Ekvationer med flera nämnare", href: 'https://www.matematikxyz.com/larare/ewExternalFiles/Z%20AB%2057%20Ekvationer%20med%20flera%20namnare%20v-1.pdf' },
      ] },
    ],
  },

  planNote: 'Planeringen är preliminär och kan ändras.',
  weeks: [
    { year: 2026, week: 50, title: 'Distributiva lagen', text: 'Förenkla uttryck, multiplicera in i parenteser och multiplicera två parenteser.', docs: ['distributiva'] },
    { year: 2026, week: 51, title: 'Balansmetoden', text: 'Ekvationer med en variabel, med nämnare och med parenteser, och att lösa ut en variabel ur en formel. Gör övningsprov 1A.', docs: ['balansmetoden', 'ovningsprov1A'] },
    { year: 2026, week: 52, off: true, title: 'Jullov' },
    { year: 2026, week: 53, off: true, title: 'Jullov' },
    { year: 2027, week: 1, off: true, title: 'Jullov', text: 'Vill du repetera? Öva på Biljett: Algebra.' },
    { year: 2027, week: 2, title: 'Från text till ekvation', text: 'Teckna ekvationer, åldersuppgifter och procent med förändringsfaktor. Gör övningsprov 2A.', docs: ['balansmetoden', 'ovningsprov2A'] },
    { year: 2027, week: 3, title: 'Ekvationssystem', text: 'Ekvationssystem med grafisk metod och ersättningsmetoden. Gör övningsprov 3A.', docs: ['ovningsprov3A'] },
    { year: 2027, week: 4, title: 'Repetition', text: 'Repetera hela kapitlet, också talföljderna, och prova utmaningarna i Balansmetoden. Gör övningsprov 4A och klara biljetten.', docs: ['talfoljder', 'balansmetoden', 'ovningsprov4A'] },
    { year: 2027, week: 5, title: 'Prov', text: 'Repetera inför provet tisdag 2 februari (preliminärt). Övningsproven 1B–4B är extra övning.', docs: ['ovningsprov1B', 'ovningsprov2B', 'ovningsprov3B', 'ovningsprov4B'] },
  ],
};
