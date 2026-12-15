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
    + `<div class="sg-doc-links"><a class="sg-btn" ${linkAttrs(`${base}.html`)}>Webb</a><a class="sg-btn" ${linkAttrs(`${base}.pdf`)}>PDF</a>`
    + (doc.extras ?? []).map((e) => `<a class="sg-btn" ${linkAttrs(`${guide.folder}${e.file}`)}>${esc(e.label)}</a>`).join('') + '</div>'
    + '</div>';
}

// En sektion som går att fälla ihop (<details>): ikonen (img/studieguide/<id utan sg->.webp, generate_studyguide_icons.py),
// rubriken och en kort sammanfattning (meta) i raden som klickas, och innehållet under. open: öppen från början.
const section = (id, title, body, { open = false, meta = '' } = {}) => `<details class="sg-section"${open ? ' open' : ''} id="${id}">`
  + `<summary><img class="sg-icon" src="img/studieguide/${id.slice(3)}.webp" alt=""><h3>${esc(title)}</h3>`
  + (meta ? `<span class="sg-meta">${esc(meta)}</span>` : '') + `</summary><div class="sg-body">${body}</div></details>`;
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

// Boken: en rad per delkapitel med sidor och en filmknapp, sedan de extra sidorna.
function bookHtml(book) {
  const rows = book.chapters.map((ch) => `<div class="sg-chapter"><span class="sg-chapter-nr">${esc(ch.nr)}</span>`
    + `<span class="sg-chapter-title">${esc(ch.title)}</span><span class="sg-chapter-pages">${esc(ch.pages)}</span>`
    + (ch.video ? `<a class="sg-btn" ${linkAttrs(ch.video)}>Film</a>` : '<span></span>') + '</div>');
  const extra = (book.extra ?? []).map((e) => `<div class="sg-chapter sg-chapter-extra"><span class="sg-chapter-nr"></span>`
    + `<span class="sg-chapter-title">${esc(e.title)}</span><span class="sg-chapter-pages">${esc(e.pages)}</span><span></span></div>`);
  return (book.intro ? `<p class="sg-note">${esc(book.intro)}</p>` : '') + `<div class="sg-chapters">${[...rows, ...extra].join('')}</div>`;
}

// Arbetsbladen från Matematik XYZ: en grupp per årskurs med länkar till bladen hos Matematik XYZ.
function xyzHtml(xyz) {
  const groups = xyz.groups.map((g) => `<div class="sg-xyz-group"><h4>${esc(g.title)}</h4><div class="sg-xyz-list">`
    + g.sheets.map((sh) => `<a class="sg-xyz-link" ${linkAttrs(sh.href)}><span class="sg-xyz-code">${esc(sh.code)}</span> ${esc(sh.title)}</a>`).join('')
    + '</div></div>');
  return (xyz.intro ? `<p class="sg-note">${esc(xyz.intro)}</p>` : '') + groups.join('');
}

// Sammanfattningen i planeringens rad: veckan vi är i nu, eller inget utanför planeringen.
function nowText(guide, current) {
  const w = guide.weeks.find((x) => x.year === current.year && x.week === current.week);
  if (!w) return '';
  return w.off ? `Nu: ${w.title}` : `Nu: vecka ${w.week}, ${w.title}`;
}

// Hela sidan. today avgör vilken vecka som markeras (i dag som standard).
export function guideHtml(guide, today = new Date()) {
  const current = isoWeekOf(today);
  const parts = [];
  parts.push(section('sg-prov', 'Inför provet',
    (guide.test?.text ? `<p class="sg-test">${esc(guide.test.text)}</p>` : '')
    + (guide.ticket ? `<a class="sg-ticket" href="${esc(guide.ticket.href)}"><span class="sg-ticket-title">${esc(guide.ticket.title)}</span><span class="sg-ticket-text">${esc(guide.ticket.text)}</span></a>` : ''),
    { open: true }));
  const goals = docsOf(guide, 'larandemal');
  if (goals.length) parts.push(section('sg-larandemal', 'Lärandemål', `<div class="sg-docs">${goals.map((d) => docHtml(guide, d)).join('')}</div>`));
  if (guide.book) parts.push(section('sg-bok', guide.book.title, bookHtml(guide.book), { meta: `${guide.book.chapters.length} delkapitel` }));
  if (guide.links?.length) {
    parts.push(section('sg-begrepp', 'Begrepp', `<div class="sg-docs">${guide.links.map((l) => `<div class="sg-doc"><div class="sg-doc-title">${esc(l.title)}</div>`
      + (l.desc ? `<div class="sg-doc-desc">${esc(l.desc)}</div>` : '')
      + `<div class="sg-doc-links"><a class="sg-btn" ${external(l.href) ? linkAttrs(l.href) : `href="${esc(l.href)}"`}>Öppna</a></div></div>`).join('')}</div>`));
  }
  if (guide.weeks?.length) {
    parts.push(section('sg-planering', 'Planering vecka för vecka',
      (guide.planNote ? `<p class="sg-note">${esc(guide.planNote)}</p>` : '')
      + `<div class="sg-weeks">${guide.weeks.map((w) => weekHtml(guide, w, current)).join('')}</div>`, { meta: nowText(guide, current) }));
  }
  const tests = docsOf(guide, 'ovningsprov');
  if (tests.length) parts.push(section('sg-ovningsprov', 'Övningsprov', `<p class="sg-note">Facit står sist i varje prov.</p><div class="sg-docs sg-docs-grid">${tests.map((d) => docHtml(guide, d)).join('')}</div>`, { meta: `${tests.length} prov` }));
  const sheets = docsOf(guide, 'arbetsblad');
  if (sheets.length) parts.push(section('sg-arbetsblad', 'Arbetsblad', `<div class="sg-docs">${sheets.map((d) => docHtml(guide, d)).join('')}</div>`, { meta: `${sheets.length} arbetsblad` }));
  if (guide.xyz) parts.push(section('sg-xyz', guide.xyz.title, xyzHtml(guide.xyz), { meta: `${guide.xyz.groups.reduce((n, g) => n + g.sheets.length, 0)} blad, åk 7–9` }));
  return parts.join('');
}
