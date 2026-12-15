// Studieguiden för kapitel 3, Algebra (studieguide-algebra.html). Allt som står på sidan står här: ändra den här filen,
// inte sidan.
//
// Ett nytt dokument (arbetsblad, övningsprov): lägg en rad i documents med
//   { id: 'kort-namn', group: 'arbetsblad', title: 'Titel', file: 'filnamn utan .html/.pdf', desc: 'En mening.' }
// där filen finns som HTML och PDF i matteprov/algebra/. Kör sedan node tools/studieguide/kopiera.mjs, som kopierar dem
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
    { id: 'ovningsprov1A', group: 'ovningsprov', title: 'Övningsprov 1A', file: 'ovningsprov1A_algebra' },
    { id: 'ovningsprov2A', group: 'ovningsprov', title: 'Övningsprov 2A', file: 'ovningsprov2A_algebra' },
    { id: 'ovningsprov3A', group: 'ovningsprov', title: 'Övningsprov 3A', file: 'ovningsprov3A_algebra' },
    { id: 'ovningsprov4A', group: 'ovningsprov', title: 'Övningsprov 4A', file: 'ovningsprov4A_algebra' },
    { id: 'ovningsprov1B', group: 'ovningsprov', title: 'Övningsprov 1B', file: 'ovningsprov1B_algebra' },
    { id: 'ovningsprov2B', group: 'ovningsprov', title: 'Övningsprov 2B', file: 'ovningsprov2B_algebra' },
    { id: 'ovningsprov3B', group: 'ovningsprov', title: 'Övningsprov 3B', file: 'ovningsprov3B_algebra' },
    { id: 'ovningsprov4B', group: 'ovningsprov', title: 'Övningsprov 4B', file: 'ovningsprov4B_algebra' },
    { id: 'distributiva', group: 'arbetsblad', title: 'Distributiva lagen', file: 'distributiva_lagen', desc: 'Förenkla, multiplicera in i parenteser och multiplicera två parenteser.' },
    { id: 'balansmetoden', group: 'arbetsblad', title: 'Balansmetoden', file: 'balansmetoden', desc: 'Ekvationer, formler, text till ekvation, ålder, procent och utmaningar.' },
    { id: 'talfoljder', group: 'arbetsblad', title: 'Talföljder', file: 'talfoljder', desc: 'Linjära talföljder och formeln för det n:te talet. Repetition: talföljderna har vi redan gått igenom.' },
  ],

  links: [
    {
      title: 'Begreppslista, kapitel 3 (Matematik XYZ)',
      href: 'https://www.matematikxyz.com/larare/ewExternalFiles/Z%20Kap%203%20Begreppslista%20v-1.pdf',
      desc: 'Begreppen i kapitlet. Öppnas hos Matematik XYZ.',
    },
  ],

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
