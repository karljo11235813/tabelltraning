// Rutorna under frågan (DOM). En fråga utan kind (Samband och förändring) får en ruta per tal med etikett och enhet;
// en fråga med kind (Tal och räkning, se forms.js) får rutor efter svarstypen, i den ordning forms.js läser dem.
// renderAnswer(container, problem, renderMath) → { read, focusFirst, lock, incompleteMessage }.

const el = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  for (const child of children) node.append(child);
  return node;
};

function box(label, extra = '') {
  const input = el('input', { type: 'text', autocomplete: 'off', spellcheck: false, className: `bj-input ${extra}`.trim() });
  input.setAttribute('aria-label', label);
  input.setAttribute('inputmode', 'text');
  return input;
}

const text = (t, className = 'bj-field-text') => el('span', { className, textContent: t });

// En fråga utan kind: som förut, en ruta per tal.
function legacyFields(container, problem) {
  problem.inputs.forEach((input, i) => {
    const wrap = el('label', { className: 'bj-field' });
    if (input.label) wrap.append(text(input.label, 'bj-field-label'));
    const b = box(input.label || 'Svar');
    b.dataset.index = String(i);
    wrap.append(b);
    if (input.suffix) wrap.append(text(input.suffix, 'bj-field-suffix'));
    container.append(wrap);
  });
}

// Formeln (KaTeX) i ett eget element, så att resten av raden är vanliga rutor.
function math(tex, renderMath) {
  const span = el('span', { className: 'bj-math' });
  renderMath(span, `\\(${tex}\\)`);
  return span;
}

function buildKind(container, problem, renderMath) {
  const field = el('div', { className: `bj-field bj-kind-${problem.kind}` });
  switch (problem.kind) {
    case 'number':
      field.append(box('Svar'));
      if (problem.unit) field.append(text(problem.unit, 'bj-field-suffix'));
      break;
    case 'fraction':
      field.append(
        box('Heltal', 'bj-whole'),
        el('span', { className: 'bj-frac' }, box('Täljare', 'bj-small'), el('span', { className: 'bj-frac-bar' }), box('Nämnare', 'bj-small')),
      );
      break;
    case 'power':
      field.append(el('span', { className: 'bj-pow' }, math(problem.base, renderMath), box('Exponent', 'bj-small bj-raised')));
      break;
    case 'sci':
      field.append(box('Talet framför tiopotensen'), el('span', { className: 'bj-pow' }, math('\\cdot 10', renderMath), box('Exponent', 'bj-small bj-raised')));
      break;
    case 'time':
      field.append(box('Timmar', 'bj-small'), text('h', 'bj-field-suffix'), box('Minuter', 'bj-small'), text('min', 'bj-field-suffix'));
      break;
    case 'pair':
      field.append(text('mellan'), box('Det mindre talet', 'bj-small'), text('och'), box('Det större talet', 'bj-small'));
      break;
    case 'choices': {
      const group = el('div', { className: 'multi-answers bj-choices', role: 'group' });
      group.setAttribute('aria-label', 'Alternativ');
      for (const option of problem.options) {
        const button = el('button', { type: 'button' });
        button.dataset.option = option.id;
        button.setAttribute('aria-pressed', 'false');
        if (option.tex) renderMath(button, `<span class="multi-letter">${option.id}</span> \\(${option.tex}\\)`);
        else button.textContent = option.text;
        group.append(button);
      }
      group.addEventListener('click', (e) => {
        const button = e.target.closest('button[data-option]');
        if (!button || button.disabled) return;
        button.setAttribute('aria-pressed', String(button.getAttribute('aria-pressed') !== 'true'));
      });
      field.append(group);
      break;
    }
    default:
      throw new Error(`Okänd svarstyp: ${problem.kind}`);
  }
  container.append(field);
}

export function renderAnswer(container, problem, renderMath) {
  container.innerHTML = '';
  if (problem.kind) buildKind(container, problem, renderMath);
  else legacyFields(container, problem);
  const boxes = () => [...container.querySelectorAll('input')];
  const emptyBox = () => boxes().find((b) => b.value.trim() === '');
  return {
    visible: problem.kind ? true : problem.inputs.length > 0,
    read() {
      if (problem.kind === 'choices') {
        return { choices: [...container.querySelectorAll('button[aria-pressed="true"]')].map((b) => b.dataset.option).join('') };
      }
      return { values: boxes().map((b) => b.value) };
    },
    // Ett bråk som inte ska stå i blandad form börjar i täljaren: heltalsrutan används bara för blandad form.
    focusFirst() {
      const first = problem.kind === 'fraction' && problem.form !== 'mixed' ? boxes()[1] : boxes()[0];
      if (first) first.focus();
      return Boolean(first);
    },
    lock() {
      for (const node of container.querySelectorAll('input, button')) node.disabled = true;
    },
    // Varför svaret inte räknas. En tom ruta får fokus.
    incompleteMessage() {
      const empty = emptyBox();
      const allEmpty = boxes().length > 0 && boxes().every((b) => b.value.trim() === '');
      switch (problem.kind) {
        case 'choices': return 'Markera minst ett alternativ.';
        case 'fraction':
          if (allEmpty) { boxes()[0].focus(); return ''; }
          return 'Skriv ett heltal, eller både täljare och nämnare.';
        case 'sci':
          if (empty) empty.focus();
          return 'Fyll i båda rutorna. Exponenten ska vara ett heltal.';
        case 'power':
          if (empty) { empty.focus(); return ''; }
          return 'Skriv exponenten som ett heltal.';
        case 'time':
          if (allEmpty) { boxes()[0].focus(); return ''; }
          return 'Skriv timmar och minuter som tal.';
        default:
          if (empty) {
            empty.focus();
            return boxes().length > 1 ? 'Fyll i alla rutor.' : '';
          }
          return 'Skriv svaret som ett tal.';
      }
    },
  };
}
