import { h, svgIcon } from '../ui.js';
import { t, setLang, lang } from '../i18n.js';
import { getState, update } from '../store.js';
import { track } from './home.js';

export function render() {
  const root = h('div', { class: 'onb' });
  const draft = { ...getState().profile };
  let step = 0;
  const STEPS = 4;

  const choice = (values, key, fmt = (v) => v) => {
    const row = h('div', { class: 'choice-row' });
    values.forEach((v) => {
      const b = h('button', { class: 'chip', 'aria-pressed': String(draft[key] === v), onclick: () => {
        draft[key] = v;
        row.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', 'false'));
        b.setAttribute('aria-pressed', 'true');
      } }, fmt(v));
      row.append(b);
    });
    return row;
  };

  function draw() {
    root.innerHTML = '';
    const dots = h('div', { class: 'step-dots' }, Array.from({ length: STEPS }, (_, i) => h('span', { class: i <= step ? 'on' : '' })));
    let body;
    if (step === 0) {
      body = h('div', {},
        h('section', { class: 'hero' },
          h('h1', {}, t('onb.welcome')),
          h('p', { class: 'hero-sub' }, t('onb.welcomeSub')),
          track({ listening: 6, reading: 6.5, writing: 5.5, speaking: 6 }, 7.5)),
        h('div', { class: 'panel', style: { marginTop: '16px' } },
          h('h3', {}, t('onb.lang')),
          h('div', { class: 'seg' },
            h('button', { 'aria-pressed': String(lang() === 'es'), onclick: () => { setLang('es', false); draft.lang = 'es'; draw(); } }, 'Español'),
            h('button', { 'aria-pressed': String(lang() === 'en'), onclick: () => { setLang('en', false); draft.lang = 'en'; draw(); } }, 'English'))));
    } else if (step === 1) {
      body = h('div', { class: 'panel stack' },
        h('h2', {}, t('onb.goalTitle')),
        h('p', { class: 'muted' }, t('onb.goalSub')),
        h('div', { class: 'field' }, h('span', { class: 'lbl' }, t('set.targetOverall')), choice([6, 6.5, 7, 7.5, 8], 'targetOverall', (v) => v.toFixed(1))),
        h('div', { class: 'field' }, h('span', { class: 'lbl' }, t('set.targetSection')), choice([6, 6.5, 7, 7.5], 'targetSection', (v) => v.toFixed(1)), h('span', { class: 'help' }, t('set.targetSectionHelp'))));
    } else if (step === 2) {
      body = h('div', { class: 'panel stack' },
        h('h2', {}, t('onb.timeTitle')),
        h('div', { class: 'field' }, h('span', { class: 'lbl' }, t('set.daily')), choice([15, 30, 45, 60, 90], 'dailyMinutes', (v) => `${v} min`)),
        h('div', { class: 'field' }, h('label', {}, t('set.examDate'), h('input', { class: 'input', type: 'date', value: draft.examDate, onchange: (e) => { draft.examDate = e.target.value; } })), h('span', { class: 'help' }, t('onb.examHelp'))),
        h('div', { class: 'field' }, h('label', {}, t('set.deadline'), h('input', { class: 'input', type: 'date', value: draft.deadline, onchange: (e) => { draft.deadline = e.target.value; } })), h('span', { class: 'help' }, t('set.deadlineHelp'))));
    } else {
      body = h('div', { class: 'panel stack' },
        h('h2', {}, t('onb.nameTitle')),
        h('div', { class: 'field' }, h('label', {}, t('set.name'), h('input', { class: 'input', value: draft.name, maxlength: 40, oninput: (e) => { draft.name = e.target.value.trim(); } })), h('span', { class: 'help' }, t('onb.nameHelp'))),
        h('div', { class: 'note' }, t('onb.privacy')));
    }
    const back = step > 0 ? h('button', { class: 'btn btn-ghost', onclick: () => { step -= 1; draw(); } }, t('common.back')) : null;
    const next = h('button', { class: 'btn btn-go', onclick: () => {
      if (step < STEPS - 1) { step += 1; draw(); return; }
      update((s) => { s.profile = { ...s.profile, ...draft, lang: lang() }; s.onboarded = true; });
      location.hash = '#/';
    } }, step < STEPS - 1 ? t('common.next') : t('onb.finish'), step === STEPS - 1 ? svgIcon('check') : null);
    root.append(dots, body, h('div', { class: 'btn-row', style: { marginTop: '16px', justifyContent: 'space-between' } }, back || h('span'), next));
  }
  draw();
  return root;
}
