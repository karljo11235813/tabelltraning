import { randInt } from './utils.js';
import { getLang, setLang, t } from './i18n.js';
import * as Audio from './audio.js';
import { factKey } from './mastery.js';
import { getAttemptsByFact, getFactStats, logAttempt, clearFactStats } from './stats-store.js';
import { BUILD_STEPS_META, BUILD_PHASES, stepFactPairs, stepTableColumns, divisionFact, phasePlan } from './build-data.js';
import { describeScope, roundPoints, formatPoints } from './result-scope.js';
import { LEVELS, assessLevels, fill, levelHint, levelRequirement } from './levels.js';
import { createStore } from './sant-falskt/storage.js';
import { isProgressRun, loadRuns, saveRun } from './run-history.js';
import { renderProgress } from './progress-panel.js';
import { clearHeatmapSelection, renderHeatmap } from './heatmap-panel.js';
import { weakFactsHtml, weakPracticeFacts } from './weak-panel.js';
import { pickFacts, practicePlan, createSession, summarize } from './missed-practice.js';
import { reviewHtml, weakReviewHtml, summaryHtml, missHtml } from './missed-panel.js';

const ROUND_SECONDS = 60;
const COUNT_TARGET = 100;
const COUNTDOWN_FROM = 3; // seconds of 3-2-1 before a test or practice round starts
const MAX_TABLE = 12;
const ACCEPTABLE_THRESHOLD = 2; // seconds/question — where the result background turns fully green
const BG_WORST_AT = 8; // seconds/question — fully orange beyond this
const WRONG_PENALTY_SECONDS = 5; // added per wrong answer before ranking (not shown in raw speed stat)

const landingScreen = document.getElementById('landingScreen');
const testSetupScreen = document.getElementById('testSetupScreen');
const setupScreen = document.getElementById('setupScreen');
const testScreen = document.getElementById('testScreen');
const resultScreen = document.getElementById('resultScreen');

const headerTitle = document.getElementById('headerTitle');
const langToggle = document.getElementById('langToggle');
const soundToggle = document.getElementById('soundToggle');

const chooseTestBtn = document.getElementById('chooseTestBtn');
const choosePracticeBtn = document.getElementById('choosePracticeBtn');
const chooseBuildBtn = document.getElementById('chooseBuildBtn');
const chooseStatsBtn = document.getElementById('chooseStatsBtn');
const backFromTest = document.getElementById('backFromTest');
const backFromPractice = document.getElementById('backFromPractice');

const buildOverviewScreen = document.getElementById('buildOverviewScreen');
const buildStepIntroScreen = document.getElementById('buildStepIntroScreen');
const buildCompleteScreen = document.getElementById('buildCompleteScreen');
const buildLadder = document.getElementById('buildLadder');
const backFromBuildOverview = document.getElementById('backFromBuildOverview');
const backFromBuildIntro = document.getElementById('backFromBuildIntro');
const backFromBuildComplete = document.getElementById('backFromBuildComplete');
const buildStepTitle = document.getElementById('buildStepTitle');
const buildStrategyText = document.getElementById('buildStrategyText');
const buildStrategyExample = document.getElementById('buildStrategyExample');
const buildStrategyDivision = document.getElementById('buildStrategyDivision');
const buildFactList = document.getElementById('buildFactList');
const buildStartBtn = document.getElementById('buildStartBtn');
const buildDoneCaption = document.getElementById('buildDoneCaption');
const buildNextBtn = document.getElementById('buildNextBtn');

const statsScreen = document.getElementById('statsScreen');
const backFromStats = document.getElementById('backFromStats');
const statsEmpty = document.getElementById('statsEmpty');
const statsContent = document.getElementById('statsContent');
const statsWeakView = document.getElementById('statsWeakView');
const statsGridView = document.getElementById('statsGridView');
const statsProgress = document.getElementById('statsProgress');
const statsResetBtn = document.getElementById('statsResetBtn');
const weakPracticeBtn = document.getElementById('weakPracticeBtn');

const testModeButtons = document.querySelectorAll('#testModeChoice button');
const testStartBtn = document.getElementById('testStartBtn');
const testStartHint = document.getElementById('testStartHint');
const testProgress = document.getElementById('testProgress');
const runStore = createStore(() => window.localStorage);

const tableGrid = document.getElementById('tableGrid');
const modeButtons = document.querySelectorAll('#modeChoice button');
const modeSub = document.getElementById('modeSub');
const opButtons = document.querySelectorAll('#opChoice button');
const startBtn = document.getElementById('startBtn');
const startHint = document.getElementById('startHint');
const selectAllBtn = document.getElementById('selectAll');
const selectNoneBtn = document.getElementById('selectNone');

const timerDisplay = document.getElementById('timerDisplay');
const timerBar = document.getElementById('timerBar');
const liveScoreLabel = document.getElementById('liveScoreLabel');
const problemBox = document.getElementById('problemBox');
const problemText = document.getElementById('problemText');
const answerInput = document.getElementById('answerInput');
const nextBtn = document.getElementById('nextBtn');
const preview1 = document.getElementById('preview1');
const vizToggle = document.getElementById('vizToggle');
const vizPanel = document.getElementById('vizPanel');

const resultTitle = document.getElementById('resultTitle');
const resultCard = document.getElementById('resultCard');
const scopeBand = document.getElementById('scopeBand');
const scopeBadge = document.getElementById('scopeBadge');
const scopeOp = document.getElementById('scopeOp');
const scopeFormat = document.getElementById('scopeFormat');
const scopeTables = document.getElementById('scopeTables');
const statCorrect = document.getElementById('statCorrect');
const statWrong = document.getElementById('statWrong');
const statSpeed = document.getElementById('statSpeed');
const penaltyNote = document.getElementById('penaltyNote');
const rankLadder = document.getElementById('rankLadder');
const againBtn = document.getElementById('againBtn');
const resultProgress = document.getElementById('resultProgress');
const missedBtn = document.getElementById('missedBtn');

const missedReviewScreen = document.getElementById('missedReviewScreen');
const missedScreen = document.getElementById('missedScreen');
const missedDoneScreen = document.getElementById('missedDoneScreen');
const backFromMissedReview = document.getElementById('backFromMissedReview');
const backFromMissed = document.getElementById('backFromMissed');
const backFromMissedDone = document.getElementById('backFromMissedDone');
const missedStartBtn = document.getElementById('missedStartBtn');
const missedCounter = document.getElementById('missedCounter');
const missedBox = document.getElementById('missedBox');
const missedProblem = document.getElementById('missedProblem');
const missedFeedback = document.getElementById('missedFeedback');
const missedInput = document.getElementById('missedInput');
const missedNextBtn = document.getElementById('missedNextBtn');
const missedAgainTestBtn = document.getElementById('missedAgainTestBtn');
const restartBtn = document.getElementById('restartBtn');

let mode = 'time';
let operation = 'mul';
let selectedTables = new Set();
let originScreen = 'practice'; // which setup screen to return to on "again"

// ---------- Bygg upp state ----------
let buildStepIndex = 0;
let buildPhase = 'order'; // one of BUILD_PHASES
let buildPhaseLen = 0;
let buildFactQueue = []; // the round's problems as { a, b, op }, drawn in order
let buildCompleted = new Set();
try {
  const savedProgress = JSON.parse(localStorage.getItem('tabelltraning_build_progress') || '[]');
  buildCompleted = new Set(savedProgress);
} catch (e) { /* localStorage unavailable — fall back to empty progress */ }

function saveBuildProgress() {
  try {
    localStorage.setItem('tabelltraning_build_progress', JSON.stringify(Array.from(buildCompleted)));
  } catch (e) { /* ignore */ }
}

// ---------- Round state ----------
let queue = [];
let correctCount = 0;
let wrongCount = 0;
let secondsLeft = ROUND_SECONDS;
let roundStartTime = 0;
let lastElapsedSeconds = 0;
let hasResult = false;
let lastRun = null; // what the finished round covered, frozen at endRound so later setting changes can't alter the result screen
let timerId = null;
let running = false;
let runAnswers = []; // this round's answers, for Öva på det du missade: { a, b, text, given, answer, correct, ms }

// ---------- Öva på det du missade state ----------
let missedSource = 'run'; // 'run': Öva på det du missade after a Test; 'stats': Öva på dina svagaste on Statistik
let missedPicked = null; // pickFacts or weakPracticeFacts, set when the review opens
let missedSession = null;
let missedShownAt = 0;

function updateSoundToggleUI() {
  const on = Audio.isSoundOn();
  soundToggle.setAttribute('aria-pressed', on ? 'true' : 'false');
  soundToggle.setAttribute('aria-label', on ? t().soundOnAria : t().soundOffAria);
}

soundToggle.addEventListener('click', () => {
  Audio.setSoundOn(!Audio.isSoundOn());
  updateSoundToggleUI();
});

// ---------- Screen navigation ----------
function showScreen(el) {
  [landingScreen, testSetupScreen, setupScreen, buildOverviewScreen,
   buildStepIntroScreen, buildCompleteScreen, statsScreen, testScreen, resultScreen,
   missedReviewScreen, missedScreen, missedDoneScreen].forEach(s => {
    s.style.display = 'none';
  });
  el.style.display = el === testScreen ? 'flex' : 'block';
  if (el === testSetupScreen) renderTestProgress(); // now that the screen has a width to measure
}

// The panel is about the 1-minute test, so it only shows while that format is chosen.
function renderTestProgress() {
  testProgress.hidden = mode !== 'time';
  if (mode === 'time') renderProgress(testProgress, loadRuns(runStore), t());
}

// On the result screen it follows the run just finished: only a real 1-minute test
// gets it, since Öva and the 100-question test aren't what the panel measures.
function renderResultProgress() {
  const show = isProgressRun(lastRun, { correct: correctCount, wrong: wrongCount });
  resultProgress.hidden = !show;
  if (show) renderProgress(resultProgress, loadRuns(runStore), t());
}

chooseTestBtn.addEventListener('click', () => {
  if (mode === 'build') mode = 'time';
  syncModeUI();
  showScreen(testSetupScreen);
});
choosePracticeBtn.addEventListener('click', () => {
  if (mode === 'build') mode = 'time';
  syncModeUI();
  showScreen(setupScreen);
});
chooseBuildBtn.addEventListener('click', () => {
  renderBuildOverview();
  showScreen(buildOverviewScreen);
});
chooseStatsBtn.addEventListener('click', () => {
  showScreen(statsScreen); // first, since the graph is drawn at its real width
  renderStatsScreen();
});
backFromStats.addEventListener('click', goHome);
function goHome() {
  clearInterval(timerId);
  running = false;
  testScreen.classList.remove('counting');
  document.body.style.backgroundColor = '';
  Audio.stopMusic();
  showScreen(landingScreen);
}

backFromTest.addEventListener('click', goHome);
backFromPractice.addEventListener('click', goHome);
backFromBuildOverview.addEventListener('click', goHome);
backFromBuildIntro.addEventListener('click', () => {
  renderBuildOverview();
  showScreen(buildOverviewScreen);
});
backFromBuildComplete.addEventListener('click', () => {
  renderBuildOverview();
  showScreen(buildOverviewScreen);
});
headerTitle.addEventListener('click', goHome);

// ---------- Mode / operation / tables helpers ----------
function syncModeUI() {
  const s = t();
  [modeButtons, testModeButtons].forEach(group => {
    group.forEach(b => b.classList.toggle('active', b.dataset.mode === mode));
  });
  modeSub.textContent = mode === 'time' ? s.modeSubTime : s.modeSubCount;
  startBtn.textContent = mode === 'time' ? s.startTime : s.startCount;
  startHint.textContent = mode === 'time' ? s.hintTime : s.hintCount;
  testStartBtn.textContent = mode === 'time' ? s.startTime : s.startCount;
  testStartHint.textContent = mode === 'time' ? s.hintTime : s.hintCount;
  renderTestProgress();
}

function setOperation(op) {
  operation = op;
  opButtons.forEach(b => b.classList.toggle('active', b.dataset.op === op));
}

function setAllTablesSelected() {
  tableGrid.querySelectorAll('input').forEach(cb => {
    cb.checked = true;
    cb.closest('label').classList.add('checked');
  });
  selectedTables = new Set(Array.from({ length: MAX_TABLE }, (_, i) => i + 1));
  updateStartButton();
}

// ---------- Language ----------
// Points (right − wrong) are shown live in Test and Öva, so wrong answers visibly cost.
function livePointsHtml() {
  const points = roundPoints({ correct: correctCount, wrong: wrongCount });
  return t().livePoints + '<b class="live-points">' + formatPoints(points) + '</b>&nbsp;&nbsp;';
}

function renderLiveLabel() {
  if (mode === 'time') {
    liveScoreLabel.innerHTML = livePointsHtml() + t().liveCorrect + '<b id="liveScore">' + correctCount + '</b>';
  } else if (mode === 'count') {
    const totalAnswered = correctCount + wrongCount;
    liveScoreLabel.innerHTML = livePointsHtml() + t().liveQuestion + '<b id="liveScore">' + totalAnswered + '</b> / ' + COUNT_TARGET;
  } else {
    const totalAnswered = correctCount + wrongCount;
    liveScoreLabel.innerHTML = t().liveQuestion + '<b id="liveScore">' + totalAnswered + '</b> / ' + buildPhaseLen;
  }
}

// The "what was tested" block: badge, operation, format and the 1–12 strip.
function renderScope(s) {
  const d = describeScope(lastRun, s);
  resultCard.classList.toggle('is-test', d.isTest);
  scopeBand.hidden = !d.band;
  scopeBand.textContent = d.band || '';
  scopeBadge.textContent = d.badge;
  scopeOp.textContent = d.operationText;
  scopeFormat.textContent = d.formatText;
  scopeTables.textContent = '';
  d.tables.forEach(({ n, included }) => {
    const cell = document.createElement('span');
    cell.className = included ? 'scope-cell on' : 'scope-cell';
    cell.textContent = n;
    scopeTables.appendChild(cell);
  });
  const chosen = d.tables.filter(x => x.included).map(x => x.n).join(', ');
  scopeTables.setAttribute('aria-label', s.scopeTablesLabel + ': ' + chosen);
}

// Self-marking levels: only on a real test. The levels are per minute, so the
// 100-question test only gets a note saying they apply to the 1-minute test.
function renderLevels(s) {
  const wrap = document.getElementById('levels');
  if (!describeScope(lastRun, s).isTest) {
    wrap.style.display = 'none';
    return;
  }
  wrap.style.display = '';
  const heading = document.getElementById('levelsHeading');
  const row = document.getElementById('levelsRow');
  const hint = document.getElementById('levelsHint');
  row.textContent = '';
  if (lastRun.mode !== 'time') {
    heading.textContent = '';
    hint.textContent = s.levelsOnlyOneMinute;
    return;
  }
  heading.textContent = s.levelsHeading;
  const result = assessLevels({ correct: correctCount, wrong: wrongCount });
  LEVELS.forEach((level, i) => {
    const box = document.createElement('div');
    box.className = 'level-box' + (result.reached[i] ? ' reached' : '') + (i === result.highest ? ' yours' : '');
    const add = (cls, text) => {
      const el = document.createElement('span');
      el.className = cls;
      el.textContent = text;
      box.appendChild(el);
    };
    add('level-check', result.reached[i] ? '✓' : '');
    add('level-name', s.levelNames[i]);
    add('level-req', levelRequirement(level, s));
    if (i === result.highest) add('level-yours', s.levelYours);
    row.appendChild(box);
  });
  hint.textContent = levelHint(result, s);
}

function renderResultText() {
  const s = t();
  const totalAnswered = correctCount + wrongCount;

  // Raw speed stat: seconds per CORRECT answer only (wrong answers don't count toward pace).
  const rawSpeed = correctCount > 0 ? lastElapsedSeconds / correctCount : null;

  // Ranking speed: same, but each wrong answer adds a time penalty first, so
  // guessing fast without accuracy can't inflate the tier. No correct answers
  // at all always lands in the worst tier (Infinity sorts past every cutoff).
  const rankSpeed = correctCount > 0
    ? (lastElapsedSeconds + wrongCount * WRONG_PENALTY_SECONDS) / correctCount
    : Infinity;

  renderScope(s);
  resultTitle.textContent = mode === 'time' ? s.resultTitleTime : s.resultTitleCount;
  document.getElementById('lblStatCorrect').textContent = s.statCorrect;
  document.getElementById('lblStatWrong').textContent = s.statWrong;
  document.getElementById('lblStatSpeed').textContent = s.statSpeed;
  againBtn.textContent = s.again;
  statCorrect.textContent = correctCount;
  statWrong.textContent = wrongCount;
  document.getElementById('statPoints').textContent = formatPoints(roundPoints({ correct: correctCount, wrong: wrongCount }));
  document.getElementById('lblStatPoints').textContent = s.statPoints;
  statSpeed.textContent = rawSpeed !== null
    ? (rawSpeed.toFixed(2).replace('.', ',') + ' s')
    : '–';

  if (wrongCount > 0 && correctCount > 0) {
    penaltyNote.textContent = s.penaltyNote.replace('{n}', WRONG_PENALTY_SECONDS);
    penaltyNote.classList.add('visible');
  } else if (totalAnswered > 0 && correctCount === 0) {
    penaltyNote.textContent = s.allWrongNote;
    penaltyNote.classList.add('visible');
  } else {
    penaltyNote.textContent = '';
    penaltyNote.classList.remove('visible');
  }

  renderLevels(s);
  renderRankLadder(rankSpeed, totalAnswered);

  if (totalAnswered > 0) {
    document.body.style.backgroundColor = speedToBgColor(rankSpeed);
  } else {
    document.body.style.backgroundColor = '';
  }

  renderResultProgress();
  renderMissedButton(s);
}

function applyLanguage() {
  const s = t();
  document.documentElement.lang = getLang();
  document.title = s.title;
  headerTitle.textContent = s.title;
  restartBtn.textContent = s.restart;
  soundToggle.textContent = s.soundLabel;
  updateSoundToggleUI();
  langToggle.querySelectorAll('button').forEach(b => b.classList.toggle('active', b.dataset.lang === getLang()));

  document.getElementById('landingHeading').textContent = s.landingHeading;
  document.getElementById('landingTestTitle').textContent = s.testTitle;
  document.getElementById('landingTestDesc').textContent = s.testDesc;
  document.getElementById('landingPracticeTitle').textContent = s.practiceTitle;
  document.getElementById('landingPracticeDesc').textContent = s.practiceDesc;
  document.getElementById('landingBuildTitle').textContent = s.buildTitle;
  document.getElementById('landingBuildDesc').textContent = s.buildDesc;
  document.getElementById('landingStatsTitle').textContent = s.statsTitle;
  document.getElementById('landingStatsDesc').textContent = s.statsDesc;
  document.getElementById('landingMulDivLabel').textContent = s.landingMulDivLabel;
  document.getElementById('landingOtherLabel').textContent = s.landingOtherLabel;
  document.getElementById('landingNegativeTitle').textContent = s.landingNegativeTitle;
  document.getElementById('landingNegativeDesc').textContent = s.landingNegativeDesc;
  document.getElementById('landingDecimalTitle').textContent = s.landingDecimalTitle;
  document.getElementById('landingDecimalDesc').textContent = s.landingDecimalDesc;
  document.getElementById('landingWordProblemsTitle').textContent = s.landingWordProblemsTitle;
  document.getElementById('landingWordProblemsDesc').textContent = s.landingWordProblemsDesc;
  document.getElementById('landingTrueFalseTitle').textContent = s.landingTrueFalseTitle;
  document.getElementById('landingTrueFalseDesc').textContent = s.landingTrueFalseDesc;
  document.getElementById('landingRepresentationsTitle').textContent = s.landingRepresentationsTitle;
  document.getElementById('landingRepresentationsDesc').textContent = s.landingRepresentationsDesc;
  document.getElementById('landingEnheterTitle').textContent = s.landingEnheterTitle;
  document.getElementById('landingEnheterDesc').textContent = s.landingEnheterDesc;
  document.getElementById('landingDiagnoserTitle').textContent = s.landingDiagnoserTitle;
  document.getElementById('landingDiagnoserDesc').textContent = s.landingDiagnoserDesc;
  document.getElementById('landingTicketTitle').textContent = s.landingTicketTitle;
  document.getElementById('landingTicketDesc').textContent = s.landingTicketDesc;
  document.getElementById('landingTalTicketTitle').textContent = s.landingTalTicketTitle;
  document.getElementById('landingTalTicketDesc').textContent = s.landingTalTicketDesc;
  document.getElementById('landingAlgebraTicketTitle').textContent = s.landingAlgebraTicketTitle;
  document.getElementById('landingAlgebraTicketDesc').textContent = s.landingAlgebraTicketDesc;
  document.getElementById('landingStudyAlgebraTitle').textContent = s.landingStudyAlgebraTitle;
  document.getElementById('landingStudyAlgebraDesc').textContent = s.landingStudyAlgebraDesc;
  document.getElementById('landingBraktrappanTitle').textContent = s.landingBraktrappanTitle;
  document.getElementById('landingBraktrappanDesc').textContent = s.landingBraktrappanDesc;

  backFromTest.textContent = s.back;
  backFromPractice.textContent = s.back;
  document.getElementById('testSetupHeading').textContent = s.testTitle;
  document.getElementById('testSetupInfo').textContent = s.testInfo;
  testModeButtons[0].textContent = s.mode1min;
  testModeButtons[1].textContent = s.mode100;

  document.getElementById('labelChooseMode').textContent = s.chooseMode;
  modeButtons[0].textContent = s.mode1min;
  modeButtons[1].textContent = s.mode100;

  document.getElementById('labelChooseOp').textContent = s.chooseOp;
  opButtons[0].textContent = s.opMul;
  opButtons[1].textContent = s.opDiv;
  opButtons[2].textContent = s.opMix;

  document.getElementById('labelChooseTables').textContent = s.chooseTables;
  selectAllBtn.textContent = s.selectAll;
  selectNoneBtn.textContent = s.selectNone;

  syncModeUI();

  document.getElementById('previewNextLbl').textContent = s.previewNext;
  answerInput.setAttribute('aria-label', s.answerAria);
  nextBtn.textContent = s.nextBtn;
  vizToggle.textContent = vizOpen ? s.vizHide : s.vizShow;

  renderLiveLabel();
  if (hasResult) renderResultText();

  if (buildOverviewScreen.style.display !== 'none') renderBuildOverview();
  if (buildStepIntroScreen.style.display !== 'none') openBuildStepIntro(buildStepIndex);
  if (buildCompleteScreen.style.display !== 'none') showBuildComplete();
  if (statsScreen.style.display !== 'none') renderStatsScreen();
  renderMissedTexts();
}

langToggle.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-lang]');
  if (!btn || btn.dataset.lang === getLang()) return;
  setLang(btn.dataset.lang);
  applyLanguage();
});

// Build table checkboxes 1..MAX_TABLE, unchecked by default
for (let n = 1; n <= MAX_TABLE; n++) {
  const label = document.createElement('label');
  label.innerHTML = '<input type="checkbox" value="' + n + '"><span>' + n + '</span>';
  tableGrid.appendChild(label);
  label.querySelector('input').addEventListener('change', (e) => {
    if (e.target.checked) {
      selectedTables.add(n);
      label.classList.add('checked');
    } else {
      selectedTables.delete(n);
      label.classList.remove('checked');
    }
    updateStartButton();
  });
}
updateStartButton();

[...modeButtons, ...testModeButtons].forEach(btn => {
  btn.addEventListener('click', () => {
    mode = btn.dataset.mode;
    syncModeUI();
  });
});

opButtons.forEach(btn => {
  btn.addEventListener('click', () => setOperation(btn.dataset.op));
});

selectAllBtn.addEventListener('click', setAllTablesSelected);

selectNoneBtn.addEventListener('click', () => {
  tableGrid.querySelectorAll('input').forEach(cb => {
    cb.checked = false;
    cb.closest('label').classList.remove('checked');
  });
  selectedTables.clear();
  updateStartButton();
});

function updateStartButton() {
  startBtn.disabled = selectedTables.size === 0;
}

// ---------- Result background color (green -> orange by speed) ----------
function speedToBgColor(avgSpeed) {
  const green = [63, 174, 116];
  const orange = [224, 138, 60];
  const clamped = Math.max(ACCEPTABLE_THRESHOLD, Math.min(BG_WORST_AT, avgSpeed));
  const ratio = (clamped - ACCEPTABLE_THRESHOLD) / (BG_WORST_AT - ACCEPTABLE_THRESHOLD);
  const rgb = green.map((g, i) => Math.round(g + (orange[i] - g) * ratio));
  return 'rgb(' + rgb.join(',') + ')';
}

// ---------- Rank ladder ----------
function renderRankLadder(avgSpeedSeconds, totalAnswered) {
  if (totalAnswered === 0) {
    rankLadder.style.display = 'none';
    rankLadder.innerHTML = '';
    return;
  }
  const tiers = t().tiers;
  const youLabel = t().tierYou;
  rankLadder.style.display = 'flex';
  const achievedIndex = tiers.findIndex(tier => avgSpeedSeconds <= tier.max);

  rankLadder.innerHTML = tiers.map((tier, i) => {
    const achieved = i === achievedIndex;
    const tierHtml = '<div class="rank-tier' + (achieved ? ' achieved' : '') + '">'
      + '<img class="tier-icon" src="img/tiers/tier-' + i + '.png" alt="">'
      + '<span class="tier-step">' + (tiers.length - i) + '</span>'
      + '<span class="tier-body">'
      +   '<span class="tier-top">'
      +     '<span class="tier-name">' + tier.label + '</span>'
      +     '<span class="tier-range">' + tier.range + '</span>'
      +   '</span>'
      +   '<span class="tier-desc">' + tier.desc + '</span>'
      + '</span>'
      + (achieved ? '<span class="tier-you">' + youLabel + '</span>' : '')
      + '</div>';
    return tierHtml;
  }).join('');
}

// ---------- Problem generation ----------
function pickTable() {
  const arr = Array.from(selectedTables);
  return arr[randInt(0, arr.length - 1)];
}

function makeProblem() {
  let op = operation;
  if (op === 'mix') op = Math.random() < 0.5 ? 'mul' : 'div';

  const table = pickTable();
  const factor = randInt(1, MAX_TABLE);

  if (op === 'mul') {
    const a = Math.random() < 0.5 ? table : factor;
    const b = a === table ? factor : table;
    return { text: a + ' × ' + b + ' =', answer: table * factor, factA: table, factB: factor };
  } else {
    const dividend = table * factor;
    return { text: dividend + ' ÷ ' + table + ' =', answer: factor, factA: table, factB: factor };
  }
}

let problemGenerator = makeProblem; // swapped to a build-step generator while in Bygg upp

function buildMulProblem(a, b) {
  const flip = Math.random() < 0.5;
  const x = flip ? a : b;
  const y = flip ? b : a;
  return { text: x + ' × ' + y + ' =', answer: a * b, factA: a, factB: b };
}

// factA is the table, as in makeProblem, so a division counts on the same fact as its multiplication.
function buildDivProblem(a, b) {
  const { dividend, divisor, quotient } = divisionFact(a, b);
  return { text: dividend + ' ÷ ' + divisor + ' =', answer: quotient, factA: a, factB: b };
}

// Draws from the round's pre-built plan (phasePlan), so the rounds in order stay in order and the mix keeps its
// new, old, new, old turns. After the last problem, the one preview slot that is never answered gets a random
// multiplication from this step.
function makeBuildProblem() {
  if (buildFactQueue.length > 0) {
    const { a, b, op } = buildFactQueue.shift();
    return op === 'div' ? buildDivProblem(a, b) : buildMulProblem(a, b);
  }
  const pairs = stepFactPairs(BUILD_STEPS_META[buildStepIndex], MAX_TABLE);
  const [a, b] = pairs[randInt(0, pairs.length - 1)];
  return buildMulProblem(a, b);
}

function refillQueue() {
  while (queue.length < 2) queue.push(problemGenerator());
}

let problemShownAt = 0;
let vizOpen = false;

function renderViz() {
  if (!vizOpen || !queue[0]) return;
  const p = queue[0];
  // Read the two numbers straight out of the displayed text (rather than
  // factA/factB, which aren't always in the same order the text shows —
  // e.g. text may show "2 × 6" while factA/factB store table=6, factor=2)
  // so the picture always matches what's on screen.
  const m = p.text.match(/(\d+)\s*[×÷]\s*(\d+)/);
  if (!m) return;
  const n1 = parseInt(m[1], 10), n2 = parseInt(m[2], 10);
  if (p.text.indexOf('÷') !== -1) {
    MathViz.renderDivision(vizPanel, n1, n2);
  } else {
    MathViz.renderMultiplication(vizPanel, n1, n2);
  }
}

vizToggle.addEventListener('click', () => {
  vizOpen = !vizOpen;
  vizToggle.textContent = vizOpen ? t().vizHide : t().vizShow;
  vizPanel.style.display = vizOpen ? 'flex' : 'none';
  renderViz();
});

function resetViz() {
  vizOpen = false;
  vizToggle.textContent = t().vizShow;
  vizPanel.style.display = 'none';
}

function renderCurrent() {
  refillQueue();
  problemText.textContent = queue[0].text;
  preview1.textContent = queue[1].text;
  problemShownAt = performance.now();
  renderViz();
}

function startRound() {
  correctCount = 0;
  wrongCount = 0;
  runAnswers = [];
  queue = [];
  running = false; // answers count from the end of the countdown
  hasResult = false;
  document.body.style.backgroundColor = '';
  problemGenerator = makeProblem;
  restartBtn.style.display = '';
  resetViz();
  Audio.startMusic(); // before the countdown: browsers only let a click start the sound

  showScreen(testScreen);

  answerInput.value = '';

  if (mode === 'time') {
    secondsLeft = ROUND_SECONDS;
    timerDisplay.textContent = secondsLeft;
    timerBar.style.width = '100%';
  } else {
    timerDisplay.textContent = '0,0 s';
    timerBar.style.width = '0%';
  }
  renderLiveLabel();
  answerInput.focus(); // also before the countdown, so a tablet opens its keyboard

  clearInterval(timerId);
  countdown(beginRound);
}

// 3, 2, 1 where the question will be, one per second, so there is time to get set.
// It runs on timerId, so going home or starting over cancels it like the round clock.
function countdown(onDone) {
  let n = COUNTDOWN_FROM;
  testScreen.classList.add('counting');
  showCountdownNumber(n);
  timerId = setInterval(() => {
    n--;
    if (n > 0) {
      showCountdownNumber(n);
      return;
    }
    clearInterval(timerId);
    testScreen.classList.remove('counting');
    onDone();
  }, 1000);
}

function showCountdownNumber(n) {
  problemText.textContent = n;
  problemText.classList.remove('countdown-pop');
  void problemText.offsetWidth; // restart animation
  problemText.classList.add('countdown-pop');
}

function beginRound() {
  running = true;
  roundStartTime = performance.now();
  tickAccum = 0; // a restart mid-second must not shorten the first second
  answerInput.value = ''; // anything typed during the countdown
  renderCurrent();
  timerId = setInterval(mode === 'time' ? tickTime : tickCount, 100);
}

let tickAccum = 0;
function tickTime() {
  tickAccum += 100;
  if (tickAccum < 1000) return;
  tickAccum = 0;
  secondsLeft--;
  timerDisplay.textContent = secondsLeft;
  timerBar.style.width = (secondsLeft / ROUND_SECONDS * 100) + '%';
  if (secondsLeft <= 0) endRound();
}

function tickCount() {
  const elapsed = (performance.now() - roundStartTime) / 1000;
  timerDisplay.textContent = elapsed.toFixed(1).replace('.', ',') + ' s';
}

function endRound() {
  running = false;
  clearInterval(timerId);
  Audio.stopMusic();
  showScreen(resultScreen);

  lastElapsedSeconds = mode === 'time'
    ? ROUND_SECONDS
    : (performance.now() - roundStartTime) / 1000;
  hasResult = true;
  lastRun = { origin: originScreen, operation, tables: new Set(selectedTables), mode };
  if (isProgressRun(lastRun, { correct: correctCount, wrong: wrongCount })) {
    saveRun(runStore, { ts: Date.now(), correct: correctCount, wrong: wrongCount });
  }

  renderResultText();
}

// ---------- Bygg upp: the rounds in BUILD_PHASES per step ----------
const PHASE_LABELS = { order: 'phaseOrder', shuffle2: 'phaseShuffle', divOrder: 'phaseDivOrder', divShuffle: 'phaseDivShuffle', mix: 'phaseMix' };

function startBuildPhase(phase) {
  mode = 'build';
  buildPhase = phase;
  buildFactQueue = phasePlan(phase, buildStepIndex, MAX_TABLE);
  buildPhaseLen = buildFactQueue.length;

  correctCount = 0;
  wrongCount = 0;
  queue = [];
  running = true;
  hasResult = false;
  problemGenerator = makeBuildProblem;
  document.body.style.backgroundColor = '';
  restartBtn.style.display = 'none'; // Bygg upp has its own phased flow
  resetViz();
  clearInterval(timerId);
  timerId = null;

  showScreen(testScreen);
  answerInput.value = '';
  timerDisplay.textContent = t()[PHASE_LABELS[phase]];
  timerBar.style.width = '0%';
  renderLiveLabel();
  renderCurrent();
  answerInput.focus();
}

function completeBuildPhase() {
  running = false;
  const next = BUILD_PHASES[BUILD_PHASES.indexOf(buildPhase) + 1];
  if (next) {
    startBuildPhase(next);
    return;
  }
  buildCompleted.add(buildStepIndex);
  saveBuildProgress();
  showBuildComplete();
}

function renderBuildOverview() {
  const s = t();
  document.getElementById('buildOverviewHeading').textContent = s.buildOverviewHeading;
  document.getElementById('buildOverviewIntro').textContent = s.buildOverviewIntro;
  backFromBuildOverview.textContent = s.back;

  const firstOpenIndex = BUILD_STEPS_META.findIndex((_, i) => !buildCompleted.has(i));
  buildLadder.innerHTML = BUILD_STEPS_META.map((_, i) => {
    const info = s.buildSteps[i];
    const done = buildCompleted.has(i);
    const isNext = !done && i === firstOpenIndex;
    const badge = done
      ? '<span class="step-badge done">' + s.doneBadge + '</span>'
      : (isNext ? '<span class="step-badge next">' + s.nextBadge + '</span>' : '');
    return '<button type="button" class="rank-tier clickable' + (done ? ' achieved' : '') + '" data-step="' + i + '">'
      + '<span class="tier-step">' + (i + 1) + '</span>'
      + '<span class="tier-body">'
      +   '<span class="tier-top">'
      +     '<span class="tier-name">' + info.title + '</span>'
      +   '</span>'
      +   '<span class="tier-desc">' + info.strategy + '</span>'
      + '</span>'
      + badge
      + '</button>';
  }).join('');
}

buildLadder.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-step]');
  if (!btn) return;
  openBuildStepIntro(parseInt(btn.dataset.step, 10));
});

function openBuildStepIntro(index) {
  buildStepIndex = index;
  const s = t();
  const info = s.buildSteps[index];
  document.getElementById('buildStepOf').textContent = s.stepOf
    .replace('{i}', index + 1).replace('{n}', BUILD_STEPS_META.length);
  buildStepTitle.textContent = info.title;
  document.getElementById('buildFactListLabel').textContent = s.factListLabel;
  renderStepTable(index);
  document.getElementById('buildStrategyLabel').textContent = s.strategyLabel;
  buildStrategyText.textContent = info.strategy;
  buildStrategyExample.textContent = info.example;
  // The division rounds: one of this step's facts backwards (the 6th, or the last in a shorter step).
  const pairs = stepFactPairs(BUILD_STEPS_META[index], MAX_TABLE);
  const { dividend, divisor } = divisionFact(...pairs[Math.min(5, pairs.length - 1)]);
  // Non-breaking spaces (also in the texts), so a formula never breaks across lines.
  buildStrategyDivision.textContent = s.divisionHint
    .replace('{div}', dividend + '\u00A0÷\u00A0' + divisor).replace('{divisor}', divisor).replace('{dividend}', dividend);
  buildStartBtn.textContent = s.startStep;
  backFromBuildIntro.textContent = s.backToOverview;
  showScreen(buildStepIntroScreen);
}

// The whole table the step teaches, first on its intro screen: 2 × 1 = 2 … 2 × 12 = 24, table first as in the strategies.
function renderStepTable(index) {
  const row = ([a, b]) => '<div class="fact-row"><span>' + a + '</span><span class="fact-op">×</span><span>' + b
    + '</span><span class="fact-op">=</span><span class="fact-product">' + (a * b) + '</span></div>';
  buildFactList.innerHTML = stepTableColumns(BUILD_STEPS_META[index], MAX_TABLE)
    .map((column) => '<div class="fact-col">' + column.map(row).join('') + '</div>').join('');
}

buildStartBtn.addEventListener('click', () => startBuildPhase('order'));

function statsLabels() {
  const s = t();
  document.getElementById('statsGridHeading').textContent = s.statsGridHeading;
  document.getElementById('statsWeakHeading').textContent = s.statsWeakHeading;
  backFromStats.textContent = s.back;
  document.getElementById('statsHeading').textContent = s.statsHeading;
  statsResetBtn.textContent = s.statsReset;
}

function renderStatsScreen() {
  const s = t();
  statsLabels();

  // The 1-minute tests are saved apart from the facts and outlive Rensa min
  // statistik, so the graph can be the only thing on the page.
  const hasFacts = Object.keys(getFactStats()).length > 0;
  const runs = loadRuns(runStore);
  const hasNothing = !hasFacts && runs.length === 0;
  statsEmpty.style.display = hasNothing ? 'block' : 'none';
  statsEmpty.textContent = s.statsEmptyMessage;
  statsContent.style.display = hasFacts ? 'block' : 'none';
  statsProgress.hidden = hasNothing;
  if (!hasNothing) renderProgress(statsProgress, runs, s);
  if (!hasFacts) return;

  renderHeatmap(statsGridView, getFactStats(), getAttemptsByFact(), s);
  statsWeakView.innerHTML = weakFactsHtml(getFactStats(), getAttemptsByFact(), s);
  weakPracticeBtn.hidden = weakPracticeFacts(getFactStats(), getAttemptsByFact()).keys.length === 0;
  weakPracticeBtn.textContent = s.weakPracticeBtn;
}

statsResetBtn.addEventListener('click', () => {
  if (!window.confirm(t().statsResetConfirm)) return;
  clearFactStats();
  clearHeatmapSelection();
  renderStatsScreen();
});

function showBuildComplete() {
  const s = t();
  const info = s.buildSteps[buildStepIndex];
  document.getElementById('buildDoneHeading').textContent = s.stepDoneHeading;
  buildDoneCaption.textContent = s.stepDoneCaption.replace('{title}', info.title);
  backFromBuildComplete.textContent = s.backToOverview;

  const hasNext = buildStepIndex < BUILD_STEPS_META.length - 1;
  buildNextBtn.textContent = hasNext
    ? s.nextStepBtn.replace('{title}', s.buildSteps[buildStepIndex + 1].title)
    : s.allStepsDoneBtn;
  buildNextBtn.onclick = () => {
    if (hasNext) {
      openBuildStepIntro(buildStepIndex + 1);
    } else {
      renderBuildOverview();
      showScreen(buildOverviewScreen);
    }
  };

  showScreen(buildCompleteScreen);
}

function submitAnswer() {
  if (!running) return;
  const raw = answerInput.value.trim();
  if (raw === '') return;

  const given = parseInt(raw, 10);
  const correct = queue[0].answer;
  const isCorrect = given === correct;
  const elapsedMs = performance.now() - problemShownAt;
  logAttempt(factKey(queue[0].factA, queue[0].factB), given, correct, isCorrect, elapsedMs, mode);
  runAnswers.push({ a: queue[0].factA, b: queue[0].factB, text: queue[0].text, given: raw, answer: correct, correct: isCorrect, ms: elapsedMs });

  if (isCorrect) {
    correctCount++;
    flash('flash-correct');
    Audio.playCorrectSfx();
  } else {
    wrongCount++;
    flash('flash-wrong');
    Audio.playWrongSfx();
  }

  renderLiveLabel();

  if (mode === 'count') {
    const totalAnswered = correctCount + wrongCount;
    timerBar.style.width = (totalAnswered / COUNT_TARGET * 100) + '%';
    if (totalAnswered >= COUNT_TARGET) {
      endRound();
      return;
    }
  } else if (mode === 'build') {
    const totalAnswered = correctCount + wrongCount;
    timerBar.style.width = (totalAnswered / buildPhaseLen * 100) + '%';
    if (totalAnswered >= buildPhaseLen) {
      completeBuildPhase();
      return;
    }
  }

  queue.shift();
  answerInput.value = '';
  renderCurrent();
}

let flashTimeout = null;
function flash(cls) {
  problemBox.classList.remove('flash-correct', 'flash-wrong');
  void problemBox.offsetWidth; // restart animation
  problemBox.classList.add(cls);
  clearTimeout(flashTimeout);
  flashTimeout = setTimeout(() => problemBox.classList.remove(cls), 250);
}

answerInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.repeat) {
    e.preventDefault();
    submitAnswer();
  }
});

nextBtn.addEventListener('click', () => {
  submitAnswer();
  answerInput.focus();
});

testStartBtn.addEventListener('click', () => {
  setAllTablesSelected();
  setOperation('mix');
  originScreen = 'test';
  startRound();
});

startBtn.addEventListener('click', () => {
  originScreen = 'practice';
  startRound();
});

// Enter on the test setup screen starts the test, so the mouse isn't needed. Enter still
// presses the back link, the header buttons and a format button that isn't chosen yet.
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' || e.repeat || testSetupScreen.style.display === 'none') return;
  const el = e.target;
  if (el === backFromTest || el.closest('header')) return;
  if (el.matches('#testModeChoice button:not(.active)')) return;
  e.preventDefault();
  testStartBtn.click();
});

// Starts the same round over from scratch (same tables, operation and format).
// The interrupted round gets no result screen. Bygg upp has its own phased flow and no restart.
function canRestart() {
  return running && mode !== 'build';
}

restartBtn.addEventListener('click', () => {
  if (canRestart()) startRound();
});

// R does the same as the restart button. Cmd/Ctrl+R still reloads the page.
document.addEventListener('keydown', (e) => {
  if (e.key !== 'r' && e.key !== 'R') return;
  if (e.metaKey || e.ctrlKey || e.altKey || !canRestart()) return;
  e.preventDefault(); // keep the r out of the answer box
  if (!e.repeat) startRound();
});

againBtn.addEventListener('click', () => {
  document.body.style.backgroundColor = '';
  showScreen(originScreen === 'test' ? testSetupScreen : setupScreen);
});

// ---------- Öva på det du missade and Öva på dina svagaste (missed-practice.js, missed-panel.js) ----------
// After a Test: the run's wrong facts and then its slowest right ones. On Statistik: the top
// of Svagaste fakta and Långsammast. Either way untimed, until each fact's latest first try
// is right. The two only differ in the review, the way back and the button after.
function renderMissedButton(s) {
  missedBtn.hidden = !describeScope(lastRun, s).isTest || pickFacts(runAnswers).keys.length === 0;
  missedBtn.textContent = s.missedBtn;
}

function leaveMissed() {
  missedSession = null;
  if (missedSource === 'stats') {
    showScreen(statsScreen);
    renderStatsScreen(); // the practice's first tries are in the statistics now
  } else {
    showScreen(resultScreen);
    renderResultText(); // also the background colour, which the practice screens leave plain
  }
}

const backText = (s) => missedSource === 'stats' ? s.weakPracticeBack : s.missedBackToResult;

function openMissedReview(source) {
  missedSource = source;
  missedPicked = source === 'stats' ? weakPracticeFacts(getFactStats(), getAttemptsByFact()) : pickFacts(runAnswers);
  document.body.style.backgroundColor = '';
  renderMissedReview(t());
  showScreen(missedReviewScreen);
  missedStartBtn.focus(); // so Enter starts
}

function renderMissedReview(s) {
  const stats = missedSource === 'stats';
  backFromMissedReview.textContent = backText(s);
  document.getElementById('missedReviewHeading').textContent = stats ? s.weakPracticeBtn : s.missedHeading;
  document.getElementById('missedReviewIntro').textContent = s.missedIntro;
  document.getElementById('missedReview').innerHTML = stats ? weakReviewHtml(missedPicked, s) : reviewHtml(missedPicked, s);
  missedStartBtn.textContent = s.missedStart;
}

function startMissedPractice() {
  const ops = missedSource === 'stats' ? 'mix' : lastRun.operation;
  missedSession = createSession(practicePlan(missedPicked.keys, ops), ops);
  showScreen(missedScreen);
  renderMissedQuestion();
  missedInput.focus();
}

function renderMissedCounter(s) {
  const p = missedSession.position;
  missedCounter.innerHTML = p.extra
    ? fill(s.missedExtra, { left: '<b>' + missedSession.left + '</b>' })
    : s.liveQuestion + '<b>' + p.index + '</b> / ' + p.total;
}

function renderMissedQuestion() {
  const s = t();
  backFromMissed.textContent = backText(s);
  missedNextBtn.textContent = s.nextBtn;
  missedInput.setAttribute('aria-label', s.answerAria);
  renderMissedCounter(s);
  missedProblem.textContent = missedSession.current.text;
  missedFeedback.hidden = true;
  missedFeedback.innerHTML = '';
  missedInput.value = '';
  missedShownAt = performance.now();
}

// After a miss the right answer stays on the screen, and it has to be typed to go on.
function showMissedFeedback(given) {
  const s = t();
  missedFeedback.innerHTML = missHtml([given], missedSession.current.answer, s)
    + '<p class="mp-retype">' + s.missedRetype + '</p>';
  missedFeedback.hidden = false;
  missedInput.value = '';
}

function flashMissed(cls) {
  missedBox.classList.remove('flash-correct', 'flash-wrong');
  void missedBox.offsetWidth; // restart animation
  missedBox.classList.add(cls);
  setTimeout(() => missedBox.classList.remove(cls), 250);
}

function submitMissed() {
  if (!missedSession || missedSession.done) return;
  const raw = missedInput.value.trim();
  if (raw === '') return;
  const given = parseInt(raw, 10);
  const q = missedSession.current;
  const ms = performance.now() - missedShownAt;
  const { correct, counted } = missedSession.submit(given, ms);
  // Only first tries go into Statistik: typing the answer that is on the screen is copying.
  if (counted) logAttempt(q.key, given, q.answer, correct, ms, 'missed');
  flashMissed(correct ? 'flash-correct' : 'flash-wrong');
  if (correct) Audio.playCorrectSfx(); else Audio.playWrongSfx();
  if (!correct) {
    if (counted) showMissedFeedback(raw);
    missedInput.value = '';
    return;
  }
  if (missedSession.done) showMissedDone();
  else renderMissedQuestion();
}

function showMissedDone() {
  renderMissedDone(t());
  showScreen(missedDoneScreen);
  missedAgainTestBtn.focus();
}

function renderMissedDone(s) {
  document.getElementById('missedDoneHeading').textContent = s.missedDoneHeading;
  document.getElementById('missedDoneCaption').textContent = s.missedDoneCaption;
  document.getElementById('missedSummary').innerHTML =
    summaryHtml(missedPicked, summarize(missedPicked.keys, missedSession.results), s);
  missedAgainTestBtn.textContent = missedSource === 'stats' ? s.weakPracticeAgain : s.missedAgainTest;
  backFromMissedDone.textContent = backText(s);
}

// A language change redraws whichever of the three screens is showing.
function renderMissedTexts() {
  const s = t();
  if ([missedReviewScreen, missedScreen, missedDoneScreen].some(el => el.style.display !== 'none')) {
    document.body.style.backgroundColor = ''; // renderResultText just coloured it for the result screen
  }
  if (missedReviewScreen.style.display !== 'none') renderMissedReview(s);
  if (missedScreen.style.display !== 'none' && missedSession && !missedSession.done) {
    backFromMissed.textContent = backText(s);
    missedNextBtn.textContent = s.nextBtn;
    renderMissedCounter(s);
    const retype = missedFeedback.querySelector('.mp-retype');
    if (retype) retype.textContent = s.missedRetype;
  }
  if (missedDoneScreen.style.display !== 'none') renderMissedDone(s);
}

missedBtn.addEventListener('click', () => openMissedReview('run'));
weakPracticeBtn.addEventListener('click', () => openMissedReview('stats'));
missedStartBtn.addEventListener('click', startMissedPractice);
backFromMissedReview.addEventListener('click', leaveMissed);
backFromMissed.addEventListener('click', leaveMissed);
backFromMissedDone.addEventListener('click', leaveMissed);
missedInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.repeat) {
    e.preventDefault();
    submitMissed();
  }
});
missedNextBtn.addEventListener('click', () => {
  submitMissed();
  missedInput.focus();
});
// After a Test the same test again: Test is always every table with × and ÷, in the format just
// played. On Statistik the weakest again, picked anew now that the practice has changed them.
missedAgainTestBtn.addEventListener('click', () => {
  if (missedSource === 'stats') {
    openMissedReview('stats');
    return;
  }
  mode = lastRun.mode;
  syncModeUI();
  testStartBtn.click();
});

updateStartButton();
applyLanguage();
showScreen(landingScreen);
