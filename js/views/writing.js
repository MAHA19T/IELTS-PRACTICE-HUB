import { h, svgIcon, toast, Timer, timerEl, confirmDialog } from '../ui.js';
import { t } from '../i18n.js';
import { load, academicWords } from '../data.js';
import { analyseWriting, countWords } from '../scoring.js';
import { renderTaskChart, chartSummary } from '../charts.js';
import { addAttempt, doneItems, updateAttempt, roundHalf } from '../store.js';
import { celebration } from '../components/finish.js';
import { freeFeedback, aiBox } from '../components/feedback.js';
import { learnBanner } from '../components/learnbanner.js';
import { gradeWriting } from '../ai.js';

export async function renderList() {
  const data = await load('writing');
  const done = doneItems('writing');
  const row = (task, n) => h('a', { class: 'row-link', href: `#/writing/${task.id}` },
    h('div', {}, h('div', { class: 'rt' }, n === 1 ? task.title : task.kind), h('div', { class: 'rm' }, task.prompt.split('\n')[0].slice(0, 110) + (task.prompt.length > 110 ? '…' : ''))),
    done.has(task.id) ? h('span', { class: 'tag done' }, t('common.done')) : h('span', { class: 'tag' }, n === 1 ? '20 min' : '40 min'));
  return h('div', {},
    h('a', { class: 'back', href: '#/practice' }, svgIcon('back'), t('nav.practice')),
    h('div', { class: 'page-head' }, h('h1', {}, 'Writing'), h('p', {}, t('write.intro'))),
    await learnBanner('writing', 'Writing'),
    h('div', { class: 'panel' }, h('h2', {}, 'Task 1'), h('p', { class: 'muted small' }, t('write.t1info')), h('div', { class: 'rows' }, data.task1.map((x) => row(x, 1)))),
    h('div', { class: 'panel' }, h('h2', {}, 'Task 2'), h('p', { class: 'muted small' }, t('write.t2info')), h('div', { class: 'rows' }, data.task2.map((x) => row(x, 2)))));
}

async function findTask(id) {
  const data = await load('writing');
  const t1 = data.task1.find((x) => x.id === id);
  if (t1) return { ...t1, task: 1 };
  const t2 = data.task2.find((x) => x.id === id);
  if (t2) return { ...t2, task: 2 };
  return null;
}

export async function renderTask(id, ctx) {
  const task = await findTask(id);
  if (!task) return h('p', {}, t('common.notFound'));
  const data = await load('writing');
  const top = h('div', {});
  const body = h('div', {});
  const page = h('div', {},
    h('a', { class: 'back', href: '#/writing' }, svgIcon('back'), 'Writing'),
    h('div', { class: 'page-head' }, h('h1', {}, `Task ${task.task}${task.title ? ` · ${task.title}` : task.kind ? ` · ${task.kind}` : ''}`)),
    top, body);
  run(body, {
    tasks: [task], ctx, phrases: data.phrases, models: data.models,
    onDone: async ({ results, minutes }) => {
      const r = results[0];
      const result = addAttempt({ type: 'writing', itemId: task.id, band: r.analysis.band, minutes, estimated: true, details: { task: task.task, words: r.analysis.metrics.total } }, 40);
      top.append(celebration({
        title: t('write.submitted'), band: r.analysis.band, line: t('write.freeLine'), result,
        actions: [h('a', { class: 'btn btn-ghost', href: '#/writing' }, t('common.more')), h('a', { class: 'btn btn-go', href: '#/' }, t('common.home'))]
      }));
      const fbArea = h('div', { class: 'stack', style: { marginTop: '16px' } },
        h('h2', {}, t('fb.title')),
        aiBox('writing', () => gradeWriting({ task: task.task, prompt: task.prompt, chartSummary: chartSummary(task.chart), text: r.text }), 'var(--write)', (ai) => {
          if (typeof ai.band === 'number') updateAttempt(result.attempt.id, { band: roundHalf(ai.band), estimated: false, details: { ...result.attempt.details, ai: true } });
          toast(t('fb.aiSaved'));
        }),
        freeFeedback('writing', r.analysis, 'var(--write)'));
      top.append(fbArea);
      top.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
  return page;
}

/**
 * tasks: [{ id, task: 1|2, prompt, chart? }]. exam: one shared timer (minutes).
 * onDone({ results: [{ task, text, analysis }], minutes })
 */
export function run(container, { tasks, exam = false, minutes, minOverride = null, phrases, models, onDone, ctx }) {
  const total = minutes || tasks.reduce((n, x) => n + (x.task === 1 ? 20 : 40), 0);
  let finished = false;
  const timer = new Timer(total * 60, { onEnd: () => { if (finished) return; toast(t('write.timeUp'), 4000); if (exam) finish(true); } });
  if (ctx) ctx.onLeave(() => timer.stop());
  const editors = [];
  const tabs = tasks.length > 1 ? h('div', { class: 'seg', style: { marginBottom: '12px' } }) : null;

  const blocks = tasks.map((task, i) => {
    const key = `iph.draft.${task.id}`;
    let saved = '';
    try { saved = localStorage.getItem(key) || ''; } catch (e) { /* storage blocked */ }
    const min = minOverride || (task.task === 1 ? 150 : 250);
    const wc = h('span', { class: 'wc' }, `0 / ${min}`);
    const ta = h('textarea', { class: 'editor', placeholder: t('write.placeholder'), 'aria-label': t('write.placeholder'), spellcheck: 'false', autocapitalize: 'sentences' });
    ta.value = saved;
    const upd = () => {
      const n = countWords(ta.value);
      wc.textContent = `${n} / ${min} ${t('fb.wordsUnit')}`;
      wc.classList.toggle('ok', n >= min);
      try { localStorage.setItem(key, ta.value); } catch (e) { /* noop */ }
    };
    ta.addEventListener('input', upd);
    upd();
    editors.push({ task, ta, key });
    const ph = phrases ? phrases[task.task === 1 ? 'task1' : 'task2'] : null;
    const model = !exam && models && task.model ? models[task.model] : null;
    return h('div', { class: 'stack' },
      h('div', { class: 'prompt-box' },
        tasks.length > 1 ? h('h3', {}, `Task ${task.task}`) : null,
        h('p', { class: 'small muted', style: { fontWeight: 700 } }, t(task.task === 1 ? 'write.t1time' : 'write.t2time')),
        task.prompt.split('\n\n').map((para) => h('p', {}, para)),
        task.chart ? renderTaskChart(task.chart) : null),
      h('div', {},
        h('div', { class: 'btn-row', style: { justifyContent: 'space-between', marginBottom: '8px' } }, h('label', { style: { fontWeight: 800 } }, t('write.yourAnswer')), wc),
        ta),
      ph ? h('details', { class: 'panel' }, h('summary', { style: { fontWeight: 800, cursor: 'pointer' } }, t('write.phrases')),
        h('div', { class: 'grid grid-2', style: { marginTop: '10px' } }, ph.map((g) => h('div', {}, h('strong', {}, g.label), h('ul', { class: 'tips small' }, g.items.map((x) => h('li', {}, x))))))) : null,
      model ? h('details', { class: 'panel' }, h('summary', { style: { fontWeight: 800, cursor: 'pointer' } }, t('write.model')),
        h('p', { class: 'tiny', style: { marginTop: '8px' } }, t('write.modelNote')),
        model.split('\n\n').map((para) => h('p', {}, para))) : null);
  });

  if (tabs) {
    tasks.forEach((task, i) => tabs.append(h('button', { 'aria-pressed': i === 0 ? 'true' : 'false', onclick: (e) => {
      tabs.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', 'false'));
      e.currentTarget.setAttribute('aria-pressed', 'true');
      blocks.forEach((b, k) => b.classList.toggle('hidden', k !== i));
    } }, `Task ${task.task}`)));
    blocks.forEach((b, i) => { if (i) b.classList.add('hidden'); });
  }

  const submitBtn = h('button', { class: 'btn btn-write btn-block', onclick: () => finish(false) }, svgIcon('check'), t('write.submit'));
  const bar = h('div', { class: 'session-bar' }, timerEl(timer, t('common.timeLeft')), h('span', { class: 'small muted' }, t('write.autosave')));
  container.append(...[bar, tabs, ...blocks, h('div', { style: { marginTop: '16px' } }, submitBtn)].filter(Boolean));
  timer.start();

  async function finish(force) {
    if (finished) return;
    const short = editors.find((e) => countWords(e.ta.value) < 30);
    if (!force && short) {
      const ok = await confirmDialog({ title: t('write.shortTitle'), body: t('write.shortBody'), ok: t('write.submitAnyway'), cancel: t('write.keepWriting') });
      if (!ok) return;
    }
    finished = true;
    timer.stop();
    submitBtn.disabled = true;
    editors.forEach((e) => { e.ta.readOnly = true; });
    const acad = await academicWords();
    const results = editors.map((e) => ({ task: e.task.task, id: e.task.id, prompt: e.task.prompt, chart: e.task.chart, text: e.ta.value, analysis: analyseWriting(e.ta.value, e.task.task, acad, minOverride) }));
    editors.forEach((e) => { try { localStorage.removeItem(e.key); } catch (err) { /* noop */ } });
    onDone && onDone({ results, minutes: timer.elapsedMin() });
  }
}

/** IELTS weighting: Task 2 counts double. */
export function combineWriting(b1, b2) {
  if (typeof b1 !== 'number') return b2;
  if (typeof b2 !== 'number') return b1;
  return roundHalf((b1 + 2 * b2) / 3);
}
