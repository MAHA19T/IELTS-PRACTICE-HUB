import { h, svgIcon, toast, Timer, timerEl } from '../ui.js';
import { t } from '../i18n.js';
import { load, findPassage } from '../data.js';
import { renderGroups } from '../components/quiz.js';
import { rawToBand } from '../scoring.js';
import { addAttempt, doneItems } from '../store.js';
import { learnBanner } from '../components/learnbanner.js';
import { celebration } from '../components/finish.js';

const LETTERS = 'ABCDEFGHIJ';

export async function renderList() {
  const data = await load('reading');
  const done = doneItems('reading');
  return h('div', {},
    h('a', { class: 'back', href: '#/practice' }, svgIcon('back'), t('nav.practice')),
    h('div', { class: 'page-head' }, h('h1', {}, 'Reading'), h('p', {}, t('read.intro'))),
    await learnBanner('reading', 'Reading'),
    data.tests.map((test) => h('div', { class: 'panel' },
      h('h2', {}, test.title),
      h('div', { class: 'rows' }, test.passages.map((p, i) => h('a', { class: 'row-link', href: `#/reading/${p.id}` },
        h('div', {}, h('div', { class: 'rt' }, `Passage ${i + 1} · ${p.title}`), h('div', { class: 'rm' }, `${p.groups.reduce((n, g) => n + g.questions.length, 0)} ${t('common.questions')} · ${p.minutes} min`)),
        done.has(p.id) ? h('span', { class: 'tag done' }, t('common.done')) : h('span', { class: 'tag' }, t('common.new'))))),
      h('div', { class: 'btn-row', style: { marginTop: '14px' } },
        h('a', { class: 'btn btn-read', href: `#/reading/test/${test.id}` }, svgIcon('clock'), t('read.fullTest'))))));
}

export async function renderPassage(id, ctx) {
  const p = await findPassage(id);
  if (!p) return h('p', {}, t('common.notFound'));
  return wrapper([p], id, p.title, p.minutes, ctx);
}

export async function renderTest(id, ctx) {
  const data = await load('reading');
  const test = data.tests.find((x) => x.id === id);
  if (!test) return h('p', {}, t('common.notFound'));
  return wrapper(test.passages, test.id, test.title, 60, ctx, true);
}

function wrapper(passages, itemId, title, minutes, ctx, exam = false) {
  const top = h('div', {});
  const body = h('div', {});
  const page = h('div', {},
    h('a', { class: 'back', href: '#/reading' }, svgIcon('back'), 'Reading'),
    h('div', { class: 'page-head' }, h('h1', {}, title), h('p', {}, t('read.timeHint', { min: minutes }))),
    top, body);
  run(body, {
    passages, minutes, exam, ctx,
    onDone: ({ correct, total, minutes: used }) => {
      const band = rawToBand(correct, total, 'reading');
      const result = addAttempt({ type: 'reading', itemId, raw: correct, total, band, minutes: used, estimated: total < 40 }, correct * 2 + 25 * passages.length);
      top.append(celebration({
        title: `${correct} / ${total}`, band,
        line: total < 40 ? t('listen.scaled') : t('listen.official'),
        result,
        actions: [h('a', { class: 'btn btn-ghost', href: '#/reading' }, t('common.more')), h('a', { class: 'btn btn-go', href: '#/' }, t('common.home'))]
      }));
      top.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
  return page;
}

export function run(container, { passages, minutes, exam = false, onDone, ctx }) {
  const quizzes = [];
  let finished = false;
  const answered = h('span', { class: 'small muted' });
  const timer = new Timer(minutes * 60, {
    onEnd: () => {
      if (finished) return;
      toast(t('read.timeUp'), 4000);
      if (exam) finish();
    }
  });
  if (ctx) ctx.onLeave(() => timer.stop());
  const checkBtn = h('button', { class: 'btn btn-read btn-sm', onclick: finish }, t('quiz.check'));
  const bar = h('div', { class: 'session-bar' }, timerEl(timer, t('common.timeLeft')), answered, checkBtn);

  const tabs = passages.length > 1 ? h('div', { class: 'seg', role: 'tablist', style: { marginBottom: '12px' } }) : null;
  const blocks = passages.map((p, i) => buildPassage(p, i));
  if (tabs) {
    passages.forEach((p, i) => tabs.append(h('button', { 'aria-pressed': i === 0 ? 'true' : 'false', onclick: (e) => {
      tabs.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', 'false'));
      e.currentTarget.setAttribute('aria-pressed', 'true');
      blocks.forEach((b, k) => b.classList.toggle('hidden', k !== i));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } }, `Passage ${i + 1}`)));
  }
  blocks.forEach((b, i) => { if (i > 0) b.classList.add('hidden'); });
  const footer = h('div', { style: { marginTop: '16px' } }, h('button', { class: 'btn btn-go btn-block', onclick: finish }, svgIcon('check'), t('quiz.check')));
  container.append(...[bar, tabs, ...blocks, footer].filter(Boolean));
  function updateCount() {
    const a = quizzes.reduce((n, q) => n + q.answeredCount(), 0);
    const tot = quizzes.reduce((n, q) => n + q.total, 0);
    answered.textContent = `${a}/${tot} ${t('read.answered')}`;
  }
  updateCount();
  timer.start();

  function finish() {
    if (finished) return;
    finished = true;
    timer.stop();
    let correct = 0; let total = 0;
    quizzes.forEach((q) => { const r = q.check(); correct += r.correct; total += r.total; });
    checkBtn.disabled = true;
    footer.innerHTML = '';
    onDone && onDone({ correct, total, minutes: timer.elapsedMin() });
  }

  function buildPassage(p) {
    const quiz = renderGroups(p.groups, { onChange: updateCount });
    quizzes.push(quiz);
    const passEl = h('article', { class: 'panel passage' },
      h('h2', {}, p.title),
      p.paragraphs.map((txt, k) => (p.labelled
        ? h('div', { class: 'para' }, h('b', {}, LETTERS[k]), h('p', {}, txt))
        : h('p', {}, txt))));
    const qEl = h('div', { class: 'panel hidden-m' }, quiz.el);
    const seg = h('div', { class: 'seg mobile-only', style: { marginBottom: '10px' } });
    const showPass = h('button', { 'aria-pressed': 'true', onclick: () => toggle(true) }, t('read.text'));
    const showQ = h('button', { 'aria-pressed': 'false', onclick: () => toggle(false) }, t('read.questions'));
    seg.append(showPass, showQ);
    function toggle(pass) {
      showPass.setAttribute('aria-pressed', String(pass));
      showQ.setAttribute('aria-pressed', String(!pass));
      if (window.matchMedia('(min-width: 980px)').matches) return;
      passEl.classList.toggle('hidden', !pass);
      qEl.classList.toggle('hidden', pass);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    if (!window.matchMedia('(min-width: 980px)').matches) qEl.classList.add('hidden');
    return h('div', {}, seg, h('div', { class: 'split' }, passEl, qEl));
  }
}
