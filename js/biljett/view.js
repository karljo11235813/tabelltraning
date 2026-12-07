// Det som visas, som HTML-text: rena funktioner som går att testa utan webbläsare. Formler står i \( \) och ritas
// av KaTeX på sidan. Det eleven skrev sätts alltid in som text (esc), aldrig som HTML.

import { arrowsSvg } from './arrows.js';
import { bubblesSvg } from './bubbles.js';
import { CATEGORIES } from './categories.js';
import { checkAnswer, givenText, mistakeFor } from './check.js';
import { formNote } from './forms.js';

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// 83 400 ms → "1:23".
export function clockText(ms) {
  const s = Math.max(0, Math.round(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

const MONTHS = ['jan', 'feb', 'mars', 'apr', 'maj', 'juni', 'juli', 'aug', 'sep', 'okt', 'nov', 'dec'];

// "i dag kl. 10.42", "i går kl. 9.05" eller "3 dec kl. 14.10", i datorns egen tid.
export function whenText(ts, now = Date.now()) {
  const d = new Date(ts);
  const day = (t) => { const x = new Date(t); x.setHours(0, 0, 0, 0); return x.getTime(); };
  const diff = Math.round((day(now) - day(ts)) / 86400000);
  const time = `kl. ${d.getHours()}.${String(d.getMinutes()).padStart(2, '0')}`;
  if (diff === 0) return `i dag ${time}`;
  if (diff === 1) return `i går ${time}`;
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${time}`;
}

// Raden med en ruta per kategori under biljetten: klara kategorier har ✓, den pågående är markerad, en som föll
// har ✗.
export function stripHtml(done, current, failedAt = null, categories = CATEGORIES) {
  return categories.map((c, i) => {
    const state = i < done ? 'is-done' : i === failedAt ? 'is-failed' : i === current ? 'is-current' : '';
    const mark = i < done ? '✓' : i === failedAt ? '✗' : String(i + 1);
    return `<span class="bj-strip-box ${state}" title="${esc(c.name)}">${mark}</span>`;
  }).join('');
}

// Under ett fel: rätt svar, ett känt fel om svaret var ett sådant, lösningen och bubblorna eller pilarna.
export function feedbackHtml(problem, given) {
  const parts = [`<div class="fb-head">Fel. Rätt svar är ${problem.answer}.</div>`];
  if (given) {
    parts.push(`<div class="fb-text">Du svarade ${esc(givenText(problem, given))}.</div>`);
    if (problem.kind && checkAnswer(problem, given).wrongForm) parts.push(`<div class="fb-text fb-mistake">${formNote(problem)}</div>`);
    const mistake = mistakeFor(problem, given);
    if (mistake) parts.push(`<div class="fb-text fb-mistake">${mistake}</div>`);
  }
  for (const line of problem.solution) parts.push(`<div class="fb-text">${line}</div>`);
  if (problem.solutionBubbles) parts.push(`<div class="bj-bubbles-wrap">${bubblesSvg(problem.solutionBubbles)}</div>`);
  if (problem.solutionArrows) parts.push(`<div class="bj-arrows-wrap">${arrowsSvg(problem.solutionArrows)}</div>`);
  return parts.join('');
}

const mistakesText = (n) => (n === 0 ? 'utan fel' : `med ${n} fel`);

export function passHtml({ ms, ts, best, official, per, seconds, mistakes = 0, maxMistakes = 0, now }) {
  const isBest = official && best !== null && ms <= best;
  return `<div class="bj-big is-ok">✓ BILJETT KLARAD</div>`
    + `<div class="bj-when">på ${clockText(ms)} ${mistakesText(mistakes)} · ${whenText(ts, now)}</div>`
    + (official
      ? `<p class="bj-sub">${isBest ? 'Det är din bästa tid hittills!' : best !== null ? `Din bästa tid: ${clockText(best)}` : ''}</p>`
      : `<p class="bj-sub bj-warn">Spelad med provvärden: ${per} ${per === 1 ? 'fråga' : 'frågor'} per kategori, ${clockText(seconds * 1000)} och ${maxMistakes} tillåtna fel. Det räknas inte som biljett.</p>`)
    + '<p class="bj-sub">Visa skärmen för din lärare.</p>';
}

// Rutan överst i lösningen efter ett tillåtet fel.
export function allowedMistakeHtml(mistakes, maxMistakes) {
  const left = maxMistakes - mistakes;
  return `<div class="bj-mistake-note">Fel ${mistakes} av ${maxMistakes} tillåtna. ${left === 0 ? 'Nästa fel stoppar biljetten.' : `Du får göra ${left} fel till.`} Du får en ny fråga av samma slag.</div>`;
}

export function timeoutHtml({ reached, total, categoryName }) {
  return `<div class="bj-big is-not">✗ TIDEN TOG SLUT</div>`
    + `<p class="bj-sub">Du hade klarat ${reached} av ${total} frågor och var på kategorin <b>${esc(categoryName)}</b>.</p>`
    + '<p class="bj-sub">Öva på de sista kategorierna utan tid, och försök igen.</p>';
}

// Startsidans sammanfattning: övade frågor, klarad biljett och de senaste försöken.
export function summaryHtml({ runs, practiced, best, now }) {
  const passed = runs.filter((r) => r.result === 'passed' && r.official);
  const rows = runs.slice(-8).reverse().map((r) => {
    const label = r.result === 'passed' ? (r.official ? '✓ Klarad' : '✓ Klarad (provvärden)') : r.result === 'timeout' ? '✗ Tiden tog slut' : `✗ ${(r.maxMistakes ?? 0) + 1} fel`;
    return `<tr class="${r.result === 'passed' ? 'is-ok' : 'is-not'}"><td>${whenText(r.ts, now)}</td><td>${label}</td><td>${r.reached} av ${r.total}</td><td>${r.mistakes ?? 0}</td><td>${clockText(r.ms)}</td></tr>`;
  }).join('');
  return `<p class="bj-practiced">Du har övat <b>${practiced}</b> ${practiced === 1 ? 'fråga' : 'frågor'}.</p>`
    + (passed.length ? `<p class="bj-passed">✓ Biljetten är klarad${best !== null ? `, bästa tid ${clockText(best)}` : ''}.</p>` : '')
    + (rows ? `<table class="bj-runs"><thead><tr><th>När</th><th>Resultat</th><th>Klarade</th><th>Fel</th><th>Tid</th></tr></thead><tbody>${rows}</tbody></table>` : '');
}
