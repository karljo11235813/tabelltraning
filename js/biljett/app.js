// Biljett till omprovet: sidan. Tre skärmar: start (läge, Övas kategorier, historiken), en omgång (biljetten mot
// klockan eller Öva utan tid) och biljettens resultat. Ett fel i biljetten visas på omgångens skärm, med frågan kvar.
// Allt som går att testa utan webbläsare finns i de andra modulerna i mappen.

import { createStore } from '../sant-falskt/storage.js';
import { drawChart } from '../diagnoser/graph.js';
import { bubblesSvg } from './bubbles.js';
import { CATEGORIES, CATEGORY_IDS } from './categories.js';
import { checkAnswer, parsePointText } from './check.js';
import { addPracticed, bestTime, loadPracticed, loadRuns, makeRun, saveRun } from './history.js';
import { createPractice, createTicket } from './run.js';
import { settingsFrom } from './settings.js';
import { allowedMistakeHtml, clockText, feedbackHtml, passHtml, stripHtml, summaryHtml, timeoutHtml } from './view.js';

const FLASH_MS = 300; // hur länge ett rätt svar färgar rutan i biljetten
const GUARD_MS = 600; // ett klick eller Enter precis efter ett fel eller resultatet räknas inte
const store = createStore(() => window.localStorage);
const settings = settingsFrom(window.location.search);

const $ = (id) => document.getElementById(id);
const startScreen = $('bjStart');
const playScreen = $('bjPlay');
const resultScreen = $('bjResult');
const practicePanel = $('bjPractice');
const categoryRow = $('bjCategories');
const counter = $('bjCounter');
const timer = $('bjTimer');
const strip = $('bjStrip');
const problemBox = $('bjProblem');
const catName = $('bjCatName');
const promptEl = $('bjPrompt');
const noteEl = $('bjNote');
const visual = $('bjVisual');
const inputsEl = $('bjInputs');
const message = $('bjMessage');
const feedback = $('bjFeedback');
const actionBtn = $('bjAction');
const actions = $('bjActions');
const failActions = $('bjFailActions');

let mode = 'ticket'; // 'ticket' eller 'practice'
let selected = new Set(CATEGORY_IDS);
let ticket = null;
let practice = null;
let practiceCategories = CATEGORY_IDS;
let chart = null; // { read } när frågan har ett koordinatsystem att klicka i
let awaitingNext = false; // Öva: svaret visas, nästa klick går vidare
let awaitingContinue = false; // biljetten: ett tillåtet fel visas, Fortsätt ger nästa fråga
let startedAt = 0;
let timerId = null;
let flashId = null;
let guardUntil = 0;

const nameOf = (id) => CATEGORIES.find((c) => c.id === id).name;

function renderMath(element, html) {
  element.innerHTML = html;
  if (typeof window.renderMathInElement === 'function') {
    window.renderMathInElement(element, { delimiters: [{ left: '\\(', right: '\\)', display: false }], throwOnError: false });
  }
}

function show(screen) {
  for (const s of [startScreen, playScreen, resultScreen]) s.hidden = s !== screen;
  window.scrollTo(0, 0);
}

// ---- Start ----

function renderCategories() {
  const all = CATEGORY_IDS.every((id) => selected.has(id));
  const button = (id, name, pressed) => `<button type="button" data-cat="${id}" aria-pressed="${pressed}" class="${pressed ? 'active' : ''}">${name}</button>`;
  categoryRow.innerHTML = button('all', 'Alla', all) + CATEGORIES.map((c, i) => button(c.id, `${i + 1}. ${c.name}`, selected.has(c.id))).join('');
  $('bjStartBtn').disabled = mode === 'practice' && selected.size === 0;
}

function setMode(next, categories = CATEGORY_IDS) {
  mode = next;
  document.querySelectorAll('.dt-mode').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
  practicePanel.hidden = mode !== 'practice';
  selected = new Set(categories);
  renderCategories();
}

function showStart(nextMode = 'ticket', categories = CATEGORY_IDS) {
  stopClock();
  const total = CATEGORIES.length * settings.per;
  const m = settings.mistakes;
  $('bjTicketDesc').textContent = `Alla ${total} frågor rätt, på högst ${clockText(settings.seconds * 1000)}. `
    + (m === 0 ? 'Första felet stoppar biljetten.' : `Du får göra ${m} fel och får då en ny fråga av samma slag. Fel nummer ${m + 1} stoppar biljetten.`)
    + (settings.official ? '' : ' (Provvärden från adressen: räknas inte som biljett.)');
  const runs = loadRuns(store);
  renderMath($('bjSummary'), summaryHtml({ runs, practiced: loadPracticed(store), best: bestTime(runs, settings.per, settings.seconds, settings.mistakes), now: Date.now() }));
  $('bjOrder').innerHTML = CATEGORIES.map((c) => `<li>${c.name}</li>`).join('');
  setMode(nextMode, categories);
  show(startScreen);
}

document.querySelector('.dt-modes').addEventListener('click', (e) => {
  const btn = e.target.closest('.dt-mode');
  if (btn && btn.dataset.mode !== mode) setMode(btn.dataset.mode);
});

categoryRow.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-cat]');
  if (!btn) return;
  const id = btn.dataset.cat;
  if (id === 'all') selected = new Set(CATEGORY_IDS.every((c) => selected.has(c)) ? [] : CATEGORY_IDS);
  else if (selected.has(id)) selected.delete(id);
  else selected.add(id);
  renderCategories();
});

$('bjStartBtn').addEventListener('click', () => {
  if (mode === 'ticket') startTicket();
  else if (selected.size > 0) startPractice(CATEGORY_IDS.filter((id) => selected.has(id)));
});

// ---- En fråga ----

function currentProblem() {
  return mode === 'ticket' ? ticket.current() : practice.current();
}

function renderProblem(problem) {
  catName.textContent = nameOf(problem.category);
  renderMath(promptEl, problem.prompt);
  noteEl.textContent = problem.note ?? '';
  noteEl.hidden = !problem.note;
  visual.innerHTML = '';
  chart = null;
  if (problem.bubbles) visual.innerHTML = `<div class="bj-bubbles-wrap">${bubblesSvg(problem.bubbles)}</div>`;
  if (problem.chart) {
    const drawn = drawChart(problem.chart.chart, problem.chart.place ? { interactive: true, label: 'Sätt ut punkten' } : { label: 'Koordinatsystem' });
    const stage = document.createElement('div');
    stage.className = 'dg-chart-stage';
    stage.append(drawn.el);
    if (problem.chart.place) {
      const hint = document.createElement('p');
      hint.className = 'dg-chart-hint';
      hint.textContent = 'Klicka på en skärning för att sätta ut punkten. Klicka på den igen för att ta bort den.';
      visual.append(hint);
      chart = drawn;
    }
    visual.append(stage);
  }
  inputsEl.innerHTML = '';
  problem.inputs.forEach((input, i) => {
    const wrap = document.createElement('label');
    wrap.className = 'bj-field';
    if (input.label) wrap.append(Object.assign(document.createElement('span'), { className: 'bj-field-label', textContent: input.label }));
    const box = document.createElement('input');
    Object.assign(box, { type: 'text', autocomplete: 'off', spellcheck: false, className: 'bj-input' });
    box.setAttribute('aria-label', input.label || 'Svar');
    box.dataset.index = String(i);
    wrap.append(box);
    if (input.suffix) wrap.append(Object.assign(document.createElement('span'), { className: 'bj-field-suffix', textContent: input.suffix }));
    inputsEl.append(wrap);
  });
  inputsEl.hidden = problem.inputs.length === 0;
  message.textContent = '';
  feedback.innerHTML = '';
  feedback.className = 'feedback';
  problemBox.classList.remove('flash-correct', 'flash-wrong');
  awaitingNext = false;
  const first = inputsEl.querySelector('input');
  if (first) first.focus();
  else if (document.activeElement) document.activeElement.blur();
}

function givenAnswer(problem) {
  if (problem.point) return { point: chart ? chart.read() : '' };
  return { values: [...inputsEl.querySelectorAll('input')].map((b) => b.value) };
}

// Ett svar som inte räknas (en tom ruta, inget tal, ingen eller flera punkter) säger vad som saknas.
function incompleteMessage(problem, given) {
  if (problem.point) return parsePointText(given.point).length > 1 ? 'Sätt ut bara en punkt.' : 'Sätt ut punkten.';
  const empty = [...inputsEl.querySelectorAll('input')].find((b) => b.value.trim() === '');
  if (empty) {
    empty.focus();
    return problem.inputs.length > 1 ? 'Fyll i alla rutor.' : '';
  }
  return 'Skriv svaret som ett tal.';
}

function submit() {
  if (performance.now() < guardUntil) return;
  if (mode === 'ticket' && awaitingContinue) {
    renderTicket();
    return;
  }
  if (mode === 'practice' && awaitingNext) {
    practice.next();
    renderPractice();
    return;
  }
  const problem = currentProblem();
  const given = givenAnswer(problem);
  if (!checkAnswer(problem, given).complete) {
    message.textContent = incompleteMessage(problem, given);
    return;
  }
  const result = mode === 'ticket' ? ticket.answer(given) : practice.answer(given);
  if (result === null) return;
  addPracticed(store);
  if (mode === 'ticket') afterTicketAnswer(result, problem, given);
  else showPracticeResult(result.correct, problem, given);
}

actionBtn.addEventListener('click', submit);

// Enter i en ruta: till nästa tomma ruta, eller svara när alla är ifyllda.
inputsEl.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' || e.repeat) return;
  e.preventDefault();
  const boxes = [...inputsEl.querySelectorAll('input')];
  const empty = boxes.find((b) => b.value.trim() === '');
  if (empty && !(mode === 'practice' && awaitingNext)) empty.focus();
  else submit();
});

// Efter ett svar i Öva går Enter vidare också när fokus inte står i en ruta.
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' || e.repeat || playScreen.hidden) return;
  if (e.target.closest('input, button, a, summary')) return;
  if ((mode === 'practice' && awaitingNext) || (mode === 'ticket' && awaitingContinue) || currentProblem()?.point) {
    e.preventDefault();
    submit();
  }
});

function lockInputs() {
  inputsEl.querySelectorAll('input').forEach((b) => { b.disabled = true; });
  if (chart) chart.el.style.pointerEvents = 'none';
}

// Den rätta punkten (streckad ring) och elevens punkt i ett nytt koordinatsystem under lösningen.
function pointFeedback(problem, given) {
  const points = parsePointText(given.point);
  const drawn = drawChart(problem.chart.chart, { points, ghost: [problem.point], label: 'Din punkt och den rätta' });
  const stage = document.createElement('div');
  stage.className = 'dg-chart-stage';
  stage.append(drawn.el);
  feedback.append(stage);
}

function showWrong(problem, given) {
  problemBox.classList.add('flash-wrong');
  renderMath(feedback, feedbackHtml(problem, given));
  feedback.className = 'feedback wrong';
  if (problem.point) pointFeedback(problem, given);
  lockInputs();
}

// ---- Biljetten ----

function startTicket() {
  mode = 'ticket';
  ticket = createTicket({ categories: CATEGORY_IDS, per: settings.per, rng: Math.random, maxMistakes: settings.mistakes });
  $('bjQuit').textContent = 'Avbryt';
  timer.hidden = false;
  actions.hidden = false;
  failActions.hidden = true;
  actionBtn.textContent = 'Svara';
  show(playScreen);
  renderTicket();
  startedAt = performance.now();
  tick();
  timerId = setInterval(tick, 250);
}

function mistakesCount() {
  return ticket.maxMistakes > 0 ? ` · Fel <b>${ticket.mistakes()}</b> av ${ticket.maxMistakes}` : '';
}

function renderTicket() {
  awaitingContinue = false;
  actionBtn.textContent = 'Svara';
  counter.innerHTML = `Fråga <b>${ticket.index() + 1}</b> av <b>${ticket.total}</b>${mistakesCount()}`;
  strip.hidden = false;
  strip.innerHTML = stripHtml(ticket.categoriesDone(), ticket.categoryIndex());
  renderProblem(ticket.current());
}

function stopClock() {
  clearInterval(timerId);
  clearTimeout(flashId);
  timerId = null;
}

function elapsed() {
  return performance.now() - startedAt;
}

function tick() {
  const left = Math.max(0, settings.seconds * 1000 - elapsed());
  timer.textContent = clockText(Math.ceil(left / 1000) * 1000);
  timer.classList.toggle('is-ending', left <= 30000);
  if (left === 0 && ticket.status() === 'playing') {
    ticket.timeout();
    finishTicket();
  }
}

function saveTicketRun(result) {
  return saveRun(store, makeRun({
    ts: Date.now(), per: settings.per, seconds: settings.seconds, official: settings.official,
    result, reached: ticket.index(), total: ticket.total, ms: Math.round(Math.min(elapsed(), settings.seconds * 1000)),
    mistakes: ticket.mistakes(), maxMistakes: ticket.maxMistakes,
  }));
}

function afterTicketAnswer({ correct, stopped }, problem, given) {
  if (correct) {
    if (ticket.status() === 'passed') {
      finishTicket();
      return;
    }
    renderTicket();
    clearTimeout(flashId);
    problemBox.classList.add('flash-correct');
    flashId = setTimeout(() => problemBox.classList.remove('flash-correct'), FLASH_MS);
    return;
  }
  // Ett tillåtet fel: lösningen visas medan klockan går, och Fortsätt ger en ny fråga av samma slag.
  if (!stopped) {
    counter.innerHTML = `Fråga <b>${ticket.index() + 1}</b> av <b>${ticket.total}</b>${mistakesCount()}`;
    showWrong(problem, given);
    feedback.insertAdjacentHTML('afterbegin', allowedMistakeHtml(ticket.mistakes(), ticket.maxMistakes));
    awaitingContinue = true;
    actionBtn.textContent = 'Fortsätt';
    actionBtn.focus();
    guardUntil = performance.now() + GUARD_MS;
    return;
  }
  // Felet efter det sista tillåtna stoppar biljetten. Frågan står kvar med lösningen under.
  stopClock();
  timer.hidden = true;
  saveTicketRun('failed');
  strip.innerHTML = stripHtml(ticket.categoriesDone(), null, ticket.categoryIndex());
  counter.innerHTML = `${ticket.maxMistakes > 0 ? `Fel nummer ${ticket.mistakes()}` : 'Fel'} på fråga <b>${ticket.index() + 1}</b> av <b>${ticket.total}</b> · ${clockText(elapsed())}`;
  showWrong(problem, given);
  actions.hidden = true;
  failActions.hidden = false;
  $('bjPracticeCat').textContent = `Öva på ${nameOf(problem.category).toLowerCase()}`;
  guardUntil = performance.now() + GUARD_MS;
  if (document.activeElement) document.activeElement.blur();
}

function finishTicket() {
  stopClock();
  const status = ticket.status();
  const ms = Math.min(elapsed(), settings.seconds * 1000);
  const before = bestTime(loadRuns(store), settings.per, settings.seconds, settings.mistakes);
  const saved = saveTicketRun(status === 'passed' ? 'passed' : 'timeout');
  const body = status === 'passed'
    ? passHtml({ ms, ts: Date.now(), best: before === null ? ms : Math.min(before, ms), official: settings.official, per: settings.per, seconds: settings.seconds, mistakes: ticket.mistakes(), maxMistakes: ticket.maxMistakes, now: Date.now() })
    : timeoutHtml({ reached: ticket.index(), total: ticket.total, categoryName: nameOf(ticket.current().category) });
  renderMath($('bjResultBody'), body + `<div class="bj-strip bj-strip-result">${stripHtml(ticket.categoriesDone(), null, status === 'passed' ? null : ticket.categoryIndex())}</div>`
    + (saved ? '' : '<p class="bj-sub">Resultatet kunde inte sparas i den här webbläsaren.</p>'));
  if (document.activeElement) document.activeElement.blur();
  show(resultScreen);
  guardUntil = performance.now() + GUARD_MS;
}

$('bjRetry').addEventListener('click', () => { if (performance.now() >= guardUntil) startTicket(); });
$('bjPracticeCat').addEventListener('click', () => {
  if (performance.now() >= guardUntil) startPractice([ticket.failure().problem.category]);
});
$('bjBackFromFail').addEventListener('click', () => { if (performance.now() >= guardUntil) showStart(); });
$('bjAgain').addEventListener('click', () => { if (performance.now() >= guardUntil) startTicket(); });
$('bjBack').addEventListener('click', () => { if (performance.now() >= guardUntil) showStart(); });
resultScreen.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.repeat) e.preventDefault(); });

// Avbryt sparar ingenting; Avsluta i Öva går tillbaka med Övas kategorier valda.
$('bjQuit').addEventListener('click', () => {
  if (mode === 'ticket') showStart();
  else showStart('practice', practiceCategories);
});

// ---- Öva ----

function startPractice(categories) {
  mode = 'practice';
  practiceCategories = categories;
  practice = createPractice({ categories, rng: Math.random });
  $('bjQuit').textContent = 'Avsluta';
  timer.hidden = true;
  actions.hidden = false;
  failActions.hidden = true;
  show(playScreen);
  renderPractice();
}

function renderPractice() {
  const { correct, wrong } = practice.tally();
  counter.innerHTML = `Rätt: <b>${correct}</b> av <b>${correct + wrong}</b>`;
  strip.hidden = true;
  actionBtn.textContent = 'Kontrollera';
  renderProblem(practice.current());
}

function showPracticeResult(correct, problem, given) {
  const { correct: right, wrong } = practice.tally();
  counter.innerHTML = `Rätt: <b>${right}</b> av <b>${right + wrong}</b>`;
  if (correct) {
    problemBox.classList.add('flash-correct');
    feedback.textContent = 'Rätt!';
    feedback.className = 'feedback correct';
    lockInputs();
  } else {
    showWrong(problem, given);
  }
  awaitingNext = true;
  actionBtn.textContent = 'Nästa';
  actionBtn.focus();
}

showStart();
