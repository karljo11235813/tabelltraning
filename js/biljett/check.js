// Rättningen av ett svar. Det eleven gav är { values: [text per ruta] } eller, när en punkt ska klickas ut,
// { point: "x,y" } (som koordinatsystemet ger det, punkt som decimaltecken och ; mellan flera punkter).

import { eq, parseAnswer } from './numbers.js';

// Punkterna i det koordinatsystemet gav, som heltal [[x, y], …]. Rutnätet har bara heltal.
export function parsePointText(text) {
  return String(text ?? '')
    .split(';')
    .map((part) => part.split(',').map(Number))
    .filter((p) => p.length === 2 && p.every(Number.isInteger));
}

// { complete, correct }. Inte complete när någon ruta är tom eller inte är ett tal, eller när ingen punkt är utsatt:
// då räknas svaret inte alls.
export function checkAnswer(problem, given) {
  if (problem.point) {
    // Precis en punkt är ett svar. Ingen punkt, eller flera, räknas inte: sidan ber om en punkt.
    const points = parsePointText(given.point);
    if (points.length !== 1) return { complete: false, correct: false };
    const [x, y] = problem.point;
    return { complete: true, correct: points[0][0] === x && points[0][1] === y };
  }
  const values = (given.values ?? []).map(parseAnswer);
  if (values.length !== problem.inputs.length || values.some((v) => v === null)) return { complete: false, correct: false };
  return { complete: true, correct: problem.inputs.every((input, i) => eq(values[i], input.answer)) };
}

// Texten för ett känt vanligt fel, eller null.
export function mistakeFor(problem, given) {
  const mistakes = problem.mistakes ?? [];
  if (problem.point) {
    const points = parsePointText(given.point);
    if (points.length !== 1) return null;
    const found = mistakes.find((m) => m.point && m.point[0] === points[0][0] && m.point[1] === points[0][1]);
    return found ? found.text : null;
  }
  const values = (given.values ?? []).map(parseAnswer);
  if (values.some((v) => v === null)) return null;
  const found = mistakes.find((m) => m.values && m.values.length === values.length && m.values.every((v, i) => eq(v, values[i])));
  return found ? found.text : null;
}

// Det eleven skrev, som text att visa (aldrig HTML).
export function givenText(problem, given) {
  if (problem.point) {
    const points = parsePointText(given.point);
    return points.length === 0 ? 'ingen punkt' : points.map(([x, y]) => `(${x}, ${y})`.replace(/-/g, '−')).join(' ');
  }
  return problem.inputs.map((input, i) => {
    const raw = (given.values?.[i] ?? '').trim();
    // Enheten står efter rutan; har eleven själv skrivit en enhet eller ett procenttecken läggs ingen till.
    const unit = input.suffix && !/[%a-zåäö]$/i.test(raw) ? ` ${input.suffix}` : '';
    return `${input.label ? `${input.label} ` : ''}${raw}${unit}`;
  }).join(', ');
}

