// Renders IELTS question groups (gap fill, short answer, multiple choice,
// True/False/Not Given, matching) and checks the answers.
import { h } from '../ui.js';
import { isCorrect, displayAnswer } from '../scoring.js';
import { t } from '../i18n.js';

export function renderGroups(groups, { onChange } = {}) {
  const answers = {};
  const qEls = {};
  const allQs = [];

  const root = h('div', { class: 'quiz' });
  for (const g of groups) {
    const gEl = h('section', { class: 'q-group' },
      h('h4', {}, g.title),
      h('p', { class: 'q-instr' }, g.instructions),
      g.box ? h('div', { class: 'q-box' }, g.box.split('\n').map((line, i) => (i === 0 && g.box.includes('\n') ? h('div', { style: { fontWeight: 800 } }, line) : h('div', {}, line)))) : null);

    for (const q of g.questions) {
      allQs.push(q);
      const set = (v) => { answers[q.n] = v; onChange && onChange(answers); };
      let control;
      if (q.type === 'gap' || q.type === 'short') {
        control = h('input', {
          type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false',
          'aria-label': `Question ${q.n}`, oninput: (e) => set(e.target.value)
        });
      } else if (q.type === 'mcq') {
        const btns = q.options.map((opt) => {
          const letter = opt.trim().charAt(0);
          const label = opt.trim().slice(1).trim();
          const b = h('button', { type: 'button', class: 'opt', 'aria-pressed': 'false', onclick: () => {
            btns.forEach((x) => x.setAttribute('aria-pressed', 'false'));
            b.setAttribute('aria-pressed', 'true');
            set(letter);
          } }, h('b', {}, letter), h('span', {}, label));
          return b;
        });
        control = h('div', { class: 'opts', role: 'group', 'aria-label': `Question ${q.n}` }, btns);
      } else if (q.type === 'tfng' || q.type === 'ynng') {
        const labels = q.type === 'tfng' ? ['TRUE', 'FALSE', 'NOT GIVEN'] : ['YES', 'NO', 'NOT GIVEN'];
        const chips = labels.map((lb) => {
          const c = h('button', { type: 'button', class: 'chip', 'aria-pressed': 'false', onclick: () => {
            chips.forEach((x) => x.setAttribute('aria-pressed', 'false'));
            c.setAttribute('aria-pressed', 'true');
            set(lb);
          } }, lb);
          return c;
        });
        control = h('div', { class: 'chips', role: 'group', 'aria-label': `Question ${q.n}` }, chips);
      } else if (q.type === 'match') {
        control = h('select', { 'aria-label': `Question ${q.n}`, onchange: (e) => set(e.target.value) },
          h('option', { value: '' }, t('quiz.choose')),
          (g.options || []).map((o) => h('option', { value: o }, o)));
      }
      const fb = h('div', { class: 'q-feedback', 'aria-live': 'polite' });
      const qEl = h('div', { class: 'q' },
        h('span', { class: 'q-n' }, q.n),
        h('div', {}, h('div', { class: 'q-prompt' }, q.prompt), control, fb));
      qEls[q.n] = { el: qEl, fb, control };
      gEl.append(qEl);
    }
    root.append(gEl);
  }

  function check() {
    let correct = 0;
    const perQ = {};
    for (const q of allQs) {
      const ok = isCorrect(q, answers[q.n]);
      perQ[q.n] = ok;
      if (ok) correct += 1;
      const { el, fb, control } = qEls[q.n];
      el.classList.toggle('correct', ok);
      el.classList.toggle('wrong', !ok);
      fb.textContent = ok ? t('quiz.correct') : `${t('quiz.answer')}: ${displayAnswer(q)}`;
      control.querySelectorAll && control.querySelectorAll('button').forEach((b) => { b.disabled = true; });
      if (control.tagName === 'INPUT' || control.tagName === 'SELECT') control.disabled = true;
    }
    return { correct, total: allQs.length, perQ };
  }

  const answeredCount = () => allQs.filter((q) => answers[q.n] !== undefined && answers[q.n] !== '').length;
  return { el: root, check, answers, total: allQs.length, answeredCount };
}
