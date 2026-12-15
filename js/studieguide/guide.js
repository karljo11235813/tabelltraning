// Studieguidens sida som HTML-text, ur en datafil som algebra.js: rena funktioner som går att testa utan webbläsare.
// Texten ur datafilen sätts alltid in som text (esc). Veckodatumen räknas fram ur ISO-veckan (måndag till fredag), och
// innevarande vecka markeras.

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const MONTHS = ['jan', 'feb', 'mars', 'apr', 'maj', 'juni', 'juli', 'aug', 'sep', 'okt', 'nov', 'dec'];
const DAY = 86400000;

// Måndag och fredag i ISO-veckan, som datum i UTC. Den 4 januari ligger alltid i vecka 1.
export function weekDates(year, week) {
  const jan4 = Date.UTC(year, 0, 4);
  const mondayWeek1 = jan4 - ((new Date(jan4).getUTCDay() + 6) % 7) * DAY;
  const monday = mondayWeek1 + (week - 1) * 7 * DAY;
  return [new Date(monday), new Date(monday + 4 * DAY)];
}

// "7–11 dec" eller "28 dec–1 jan".
export function weekDatesText(year, week) {
  const [mon, fri] = weekDates(year, week);
  const m1 = MONTHS[mon.getUTCMonth()];
  const m2 = MONTHS[fri.getUTCMonth()];
  return m1 === m2 ? `${mon.getUTCDate()}–${fri.getUTCDate()} ${m2}` : `${mon.getUTCDate()} ${m1}–${fri.getUTCDate()} ${m2}`;
}

// { year, week } för ett datum (UTC).
export function isoWeekOf(date) {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  d.setUTCDate(d.getUTCDate() + 3 - ((d.getUTCDay() + 6) % 7)); // torsdagen i samma vecka
  const year = d.getUTCFullYear();
  const [mondayWeek1] = weekDates(year, 1);
  return { year, week: 1 + Math.round((d - mondayWeek1 - 3 * DAY) / (7 * DAY)) };
}

const external = (href) => /^https?:/.test(href);
const linkAttrs = (href) => `href="${esc(href)}" target="_blank" rel="noopener"`;

function docHtml(guide, doc) {
  const base = `${guide.folder}${doc.file}`;
  return `<div class="sg-doc">`
    + `<div class="sg-doc-title">${esc(doc.title)}</div>`
    + (doc.desc ? `<div class="sg-doc-desc">${esc(doc.desc)}</div>` : '')
    + `<div class="sg-doc-links"><a class="sg-btn" ${linkAttrs(`${base}.html`)}>Webb</a><a class="sg-btn" ${linkAttrs(`${base}.pdf`)}>PDF</a></div>`
    + '</div>';
}

const section = (id, title, body, extra = '') => `<section class="sg-section ${extra}" id="${id}"><h3>${esc(title)}</h3>${body}</section>`;
const docsOf = (guide, group) => guide.documents.filter((d) => d.group === group);

function weekHtml(guide, w, current) {
  const isNow = current && current.year === w.year && current.week === w.week;
  const cls = ['sg-week', w.off ? 'is-off' : '', isNow ? 'is-current' : ''].filter(Boolean).join(' ');
  const docs = (w.docs ?? []).map((id) => guide.documents.find((d) => d.id === id)).filter(Boolean);
  return `<div class="${cls}">`
    + `<div class="sg-week-head"><span class="sg-week-nr">Vecka ${w.week}</span><span class="sg-week-dates">${weekDatesText(w.year, w.week)}</span>`
    + (isNow ? '<span class="sg-now">Denna vecka</span>' : '') + '</div>'
    + `<div class="sg-week-body"><div class="sg-week-title">${esc(w.title)}</div>`
    + (w.text ? `<p>${esc(w.text)}</p>` : '')
    + (docs.length ? `<div class="sg-week-docs">${docs.map((d) => `<a ${linkAttrs(`${guide.folder}${d.file}.html`)}>${esc(d.title)}</a>`).join('')}</div>` : '')
    + '</div></div>';
}

// Hela sidan. today avgör vilken vecka som markeras (i dag som standard).
export function guideHtml(guide, today = new Date()) {
  const current = isoWeekOf(today);
  const parts = [];
  parts.push(section('sg-prov', 'Inför provet',
    (guide.test?.text ? `<p class="sg-test">${esc(guide.test.text)}</p>` : '')
    + (guide.ticket ? `<a class="sg-ticket" href="${esc(guide.ticket.href)}"><span class="sg-ticket-title">${esc(guide.ticket.title)}</span><span class="sg-ticket-text">${esc(guide.ticket.text)}</span></a>` : ''),
    'sg-first'));
  const goals = docsOf(guide, 'larandemal');
  if (goals.length) parts.push(section('sg-larandemal', 'Lärandemål', `<div class="sg-docs">${goals.map((d) => docHtml(guide, d)).join('')}</div>`));
  if (guide.links?.length) {
    parts.push(section('sg-begrepp', 'Begrepp', `<div class="sg-docs">${guide.links.map((l) => `<div class="sg-doc"><div class="sg-doc-title">${esc(l.title)}</div>`
      + (l.desc ? `<div class="sg-doc-desc">${esc(l.desc)}</div>` : '')
      + `<div class="sg-doc-links"><a class="sg-btn" ${external(l.href) ? linkAttrs(l.href) : `href="${esc(l.href)}"`}>Öppna</a></div></div>`).join('')}</div>`));
  }
  if (guide.weeks?.length) {
    parts.push(section('sg-planering', 'Planering vecka för vecka',
      (guide.planNote ? `<p class="sg-note">${esc(guide.planNote)}</p>` : '')
      + `<div class="sg-weeks">${guide.weeks.map((w) => weekHtml(guide, w, current)).join('')}</div>`));
  }
  const tests = docsOf(guide, 'ovningsprov');
  if (tests.length) parts.push(section('sg-ovningsprov', 'Övningsprov', `<p class="sg-note">Facit står sist i varje prov.</p><div class="sg-docs sg-docs-grid">${tests.map((d) => docHtml(guide, d)).join('')}</div>`));
  const sheets = docsOf(guide, 'arbetsblad');
  if (sheets.length) parts.push(section('sg-arbetsblad', 'Arbetsblad', `<div class="sg-docs">${sheets.map((d) => docHtml(guide, d)).join('')}</div>`));
  return parts.join('');
}
