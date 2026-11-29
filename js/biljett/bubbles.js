// Förändringen som på tavlan: bubblor (före, efter) med tre pilar emellan, i ordningen ff överst, pf i mitten och
// ski (skillnaden) nederst. Ren funktion som ger SVG som text, så att den går att testa utan webbläsare.
//
// states: [{ caption: "före", value: "80 kr" }, …], två eller tre bubblor. value null = tom, "?" = det som söks.
// arrows: en per mellanrum, { ff, pf, ski }: texten efter "ff = " osv., null = pilen utan värde, "?" = det som söks.

const BUBBLE_RX = 64;
const BUBBLE_RY = 82;
const GAP = 250; // från en bubblas kant till nästa
const CY = 104;
const ARROW_Y = [46, 106, 166];
const KEYS = ['ff', 'pf', 'ski'];

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function bubblesSvg({ states, arrows, label = 'Förändringen som bubblor och pilar' }) {
  const n = states.length;
  const width = 2 * BUBBLE_RX * n + GAP * (n - 1) + 8;
  const height = 214;
  const cx = (i) => 4 + BUBBLE_RX + i * (2 * BUBBLE_RX + GAP);
  const parts = [];

  states.forEach((s, i) => {
    const asked = s.value === '?';
    parts.push(`<ellipse class="bj-bubble${asked ? ' is-asked' : ''}" cx="${cx(i)}" cy="${CY}" rx="${BUBBLE_RX}" ry="${BUBBLE_RY}"/>`);
    if (s.caption) parts.push(`<text class="bj-bubble-caption" x="${cx(i)}" y="${CY - 26}" text-anchor="middle">${esc(s.caption)}</text>`);
    if (s.value != null) parts.push(`<text class="bj-bubble-value${asked ? ' is-asked' : ''}" x="${cx(i)}" y="${CY + 14}" text-anchor="middle">${esc(s.value)}</text>`);
  });

  arrows.forEach((arrow, i) => {
    const x0 = cx(i) + BUBBLE_RX + 10;
    const x1 = cx(i + 1) - BUBBLE_RX - 10;
    const mid = (x0 + x1) / 2;
    KEYS.forEach((key, k) => {
      const y = ARROW_Y[k];
      const value = arrow[key];
      const asked = value === '?';
      const cls = `bj-arrow${asked ? ' is-asked' : ''}${value == null ? ' is-empty' : ''}`;
      parts.push(`<line class="${cls}" x1="${x0}" y1="${y}" x2="${x1 - 12}" y2="${y}"/>`);
      parts.push(`<polygon class="${cls} bj-arrow-head" points="${x1},${y} ${x1 - 14},${y - 7} ${x1 - 14},${y + 7}"/>`);
      const text = value == null ? key : `${key} = ${value}`;
      parts.push(`<text class="bj-arrow-label${asked ? ' is-asked' : ''}${value == null ? ' is-empty' : ''}" x="${mid}" y="${y - 9}" text-anchor="middle">${esc(text)}</text>`);
    });
  });

  return `<svg class="bj-bubbles" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(label)}">${parts.join('')}</svg>`;
}
