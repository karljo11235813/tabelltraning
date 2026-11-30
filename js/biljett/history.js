// Det som sparas i webbläsaren, via createStore (sant-falskt/storage.js): varje biljettförsök och antalet frågor
// eleven har övat på. Ingenting skickas någonstans.

export const RUNS_KEY = 'biljett.samband.runs';
export const PRACTICED_KEY = 'biljett.samband.practiced';
const MAX_RUNS = 300;

// ts: när försöket slutade. reached: antal klarade frågor. ms: tiden. result: 'passed', 'failed' eller 'timeout'.
// mistakes: antal fel, maxMistakes: hur många som var tillåtna.
export function makeRun({ ts, per, seconds, official, result, reached, total, ms, mistakes = 0, maxMistakes = 0 }) {
  return { ts, per, seconds, official, result, reached, total, ms, mistakes, maxMistakes };
}

const isRun = (r) => r && typeof r.ts === 'number' && typeof r.result === 'string';

export function loadRuns(store) {
  const runs = store.get(RUNS_KEY);
  return Array.isArray(runs) ? runs.filter(isRun) : [];
}

export function saveRun(store, run) {
  return store.set(RUNS_KEY, [...loadRuns(store), run].slice(-MAX_RUNS));
}

// Bästa tiden för en klarad biljett med samma värden, eller null. Försök från före tillåtna fel har inget maxMistakes.
export function bestTime(runs, per, seconds, maxMistakes = 0) {
  const times = runs
    .filter((r) => r.result === 'passed' && r.per === per && r.seconds === seconds && (r.maxMistakes ?? 0) === maxMistakes)
    .map((r) => r.ms);
  return times.length ? Math.min(...times) : null;
}

export function loadPracticed(store) {
  const n = store.get(PRACTICED_KEY);
  return Number.isInteger(n) && n > 0 ? n : 0;
}

export function addPracticed(store, count = 1) {
  return store.set(PRACTICED_KEY, loadPracticed(store) + count);
}
