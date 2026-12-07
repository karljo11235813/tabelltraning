// Pilarna mellan termerna när två parenteser multipliceras, som eleverna ritar dem på arbetsbladet om distributiva
// lagen: en båge från varje term i den första parentesen till varje term i den andra. Bågarna från den första termen
// går ovanför raden och bågarna från den andra under. Ren funktion som ger SVG som text (som bubbles.js), så att den går
// att testa utan webbläsare. Termerna är vanlig text ('x', '− 3', '2x²') och escapas. Klasserna heter bj-dist-…,
// eftersom bj-arrow redan är bubblornas pilar (bubbles.js), som fylls.

const FONT = 28;
const CHAR = 15; // ungefärlig bredd per tecken
const PAD = 30; // luft runt en term
const PAREN = 14;
const BASE = 96; // textens baslinje
const MID = BASE - FONT * 0.35; // mitt i texten, där bågarna börjar och slutar

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const widthOf = (t) => Math.max(1, [...String(t)].length) * CHAR + PAD;

// Termernas mitt och parentesernas plats, från vänster.
function layout(left, right) {
  let x = 6;
  const items = [];
  const place = (t) => {
    const w = widthOf(t);
    items.push({ text: t, x: x + w / 2 });
    x += w;
    return x - w / 2;
  };
  const paren = (p) => {
    items.push({ text: p, x: x + PAREN / 2, paren: true });
    x += PAREN;
  };
  paren('(');
  const l = left.map(place);
  paren(')');
  paren('(');
  const r = right.map(place);
  paren(')');
  return { items, l, r, width: x + 6 };
}

// En båge från x1 till x2, ovanför (up) eller under raden, och en pilspets i slutet. Ändpunkterna flyttas isär lite
// (spread), så att två bågar från samma term inte börjar i samma punkt.
function arc(x0, x3, up, j, spreadStart, spreadEnd) {
  const x1 = x0 + spreadStart;
  const x2 = x3 + spreadEnd;
  const dist = Math.abs(x2 - x1);
  const h = 22 + dist * 0.22 + j * 4;
  const y = up ? MID - FONT * 0.55 : MID + FONT * 0.55;
  const cy = up ? y - 2 * h : y + 2 * h;
  const cx = (x1 + x2) / 2;
  const curve = `M ${x1.toFixed(1)} ${y.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y.toFixed(1)}`;
  // Pilspetsen längs kurvans riktning i slutet (från kontrollpunkten mot slutet).
  const dx = x2 - cx;
  const dy = y - cy;
  const len = Math.hypot(dx, dy);
  const ux = dx / len;
  const uy = dy / len;
  const size = 9;
  const back = (s) => [x2 - ux * size + s * -uy * size * 0.6, y - uy * size + s * ux * size * 0.6];
  const [ax, ay] = back(1);
  const [bx, by] = back(-1);
  const head = `M ${ax.toFixed(1)} ${ay.toFixed(1)} L ${x2.toFixed(1)} ${y.toFixed(1)} L ${bx.toFixed(1)} ${by.toFixed(1)}`;
  return `<path class="bj-dist-arrow" d="${curve}" fill="none" stroke="currentColor" stroke-width="2.2"/>`
    + `<path class="bj-dist-arrow-head" d="${head}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
}

export function arrowsSvg({ left, right, label = 'Pilar från varje term i den första parentesen till varje term i den andra' }) {
  const { items, l, r, width } = layout(left, right);
  const spread = (k, count) => (k - (count - 1) / 2) * 10;
  const arrows = l.flatMap((x1, i) => r.map((x2, j) => arc(x1, x2, i % 2 === 0, j, spread(j, r.length), spread(i, l.length))));
  const texts = items.map((it) => `<text x="${it.x.toFixed(1)}" y="${BASE}" text-anchor="middle" font-size="${FONT}"${it.paren ? ' class="bj-arrows-paren"' : ''}>${esc(it.text)}</text>`);
  const height = BASE + 92;
  return `<svg class="bj-arrows" viewBox="0 0 ${width.toFixed(0)} ${height}" width="${width.toFixed(0)}" role="img" aria-label="${esc(label)}">`
    + `<g transform="translate(0, 8)">${arrows.join('')}${texts.join('')}</g></svg>`;
}
