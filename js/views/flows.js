// Multi-section flows: the diagnostic test and the full mock exam.
import { h, svgIcon, fmtBand, shuffle } from '../ui.js';
import { t } from '../i18n.js';
import { load, academicWords } from '../data.js';
import { rawToBand, analyseSpeaking } from '../scoring.js';
import { addAttempt, overallBand, estimateOverall, update, getState, SKILLS } from '../store.js';
import { levelSummary } from '../components/level.js';
import { celebration } from '../components/finish.js';
import * as Listening from './listening.js';
import * as Reading from './reading.js';
import * as Writing from './writing.js';
import * as Speaking from './speaking.js';

const LABEL = { listening: 'Listening', reading: 'Reading', writing: 'Writing', speaking: 'Speaking' };
const BTN = { listening: 'btn-listen', reading: 'btn-read', writing: 'btn-write', speaking: 'btn-speak' };
const TILE = { listening: 'listen', reading: 'read', writing: 'write', speaking: 'speak' };

function stepper(steps, current) {
  return h('div', { class: 'step-dots', 'aria-hidden': 'true' }, steps.map((s, i) => h('span', { class: i <= current ? 'on' : '' })));
}

/** Generic runner: sections = [{ skill, start(container, done(band|null, info)) }] */
function runFlow(root, { kind, title, intro, sections, onFinish, ctx }) {
  const bands = { listening: null, reading: null, writing: null, speaking: null };
  const totalMinutes = { v: 0 };
  let k = -1;

  function head(sub) {
    return h('div', { class: 'page-head' },
      h('a', { class: 'back', href: '#/practice' }, svgIcon('back'), t('nav.practice')),
      stepper(['intro', ...sections.map((s) => s.skill), 'result'], k + 1),
      h('h1', {}, title), sub ? h('p', {}, sub) : null);
  }

  function showIntro() {
    root.innerHTML = '';
    root.append(head(), intro, h('div', { class: 'btn-row', style: { marginTop: '16px' } },
      h('button', { class: 'btn btn-go', onclick: () => next() }, svgIcon('play'), t('flow.start'))));
  }

  function next() {
    k += 1;
    window.scrollTo({ top: 0 });
    if (k >= sections.length) return showResult();
    const sec = sections[k];
    root.innerHTML = '';
    const body = h('div', {});
    const skip = sec.optional ? h('button', { class: 'linkish', onclick: () => { bands[sec.skill] = null; next(); } }, t('flow.skip')) : null;
    root.append(...[head(`${LABEL[sec.skill]} · ${sec.desc}`), skip ? h('p', {}, skip) : null, body].filter(Boolean));
    sec.start(body, (band, minutes = 0) => {
      bands[sec.skill] = band;
      totalMinutes.v += minutes;
      const cont = h('div', { class: 'panel', style: { marginTop: '16px', textAlign: 'center' } },
        h('p', { class: 'muted', style: { marginBottom: '4px' } }, `${LABEL[sec.skill]}: ${t('flow.estimated')}`),
        h('div', { class: 'overall-big', style: { color: 'var(--ink)' } }, fmtBand(band)),
        h('button', { class: `btn ${k + 1 < sections.length ? BTN[sections[k + 1].skill] : 'btn-go'}`, style: { marginTop: '10px' }, onclick: next },
          k + 1 < sections.length ? `${t('flow.continue')} ${LABEL[sections[k + 1].skill]}` : t('flow.seeResults')));
      body.prepend(cont);
      cont.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, ctx);
  }

  function showResult() {
    root.innerHTML = '';
    const ov = overallBand(bands);
    const result = onFinish(bands, ov, Math.round(totalMinutes.v));
    const st = getState();
    const unmeasured = SKILLS.filter((s) => typeof bands[s] !== 'number');
    const weakest = SKILLS.filter((s) => typeof bands[s] === 'number' && bands[s] < st.profile.targetSection).sort((a, b) => bands[a] - bands[b])[0];
    const advice = unmeasured.length ? t('flow.measure', { skills: unmeasured.map((s) => LABEL[s]).join(', ') })
      : weakest ? t('flow.focus', { skill: LABEL[weakest] }) : t('flow.allOnTarget');
    const est = estimateOverall(bands);
    root.append(head(),
      celebration({ title: kind === 'mock' ? t('flow.mockDone') : t('flow.diagDone'), band: est ? est.band : undefined,
        line: !est ? t('flow.partial') : est.partial ? t('flow.partialLine') : t('flow.overallLine', { target: fmtBand(st.profile.targetOverall) }), result }),
      h('div', { style: { marginTop: '16px' } }, levelSummary(bands, st.profile.targetOverall)),
      h('div', { class: 'grid grid-4', style: { marginTop: '16px' } }, SKILLS.map((s) => h('div', { class: `tile ${TILE[s]}` },
        h('span', { class: 'tile-band' }, fmtBand(bands[s])), h('h3', {}, LABEL[s]),
        h('p', {}, typeof bands[s] === 'number' ? (bands[s] >= st.profile.targetSection ? t('flow.onTarget') : t('flow.below', { n: fmtBand(st.profile.targetSection - bands[s]) })) : t('flow.skipped'))))),
      h('div', { class: 'note', style: { marginTop: '16px' } }, advice),
      h('div', { class: 'btn-row', style: { marginTop: '16px' } }, h('a', { class: 'btn btn-go', href: '#/' }, t('flow.seePlan')), h('a', { class: 'btn btn-ghost', href: '#/progress' }, t('nav.progress'))));
  }

  showIntro();
}

export async function renderDiagnostic(ctx) {
  const [ld, rd, wd, sd] = await Promise.all([load('listening'), load('reading'), load('writing'), load('speaking')]);
  const root = h('div', {});
  const intro = h('div', { class: 'panel stack-sm' },
    h('p', {}, t('diag.intro1')),
    h('ul', { class: 'tips' }, h('li', {}, t('diag.l')), h('li', {}, t('diag.r')), h('li', {}, t('diag.w')), h('li', {}, t('diag.s'))),
    h('p', { class: 'muted small' }, t('diag.intro2')));
  runFlow(root, {
    kind: 'diagnostic', title: t('diag.title'), intro, ctx,
    sections: [
      { skill: 'listening', desc: t('diag.ldesc'), start: (el, done, c) => Listening.run(el, { parts: [ld.diagnostic], exam: true, ctx: c, onDone: (r) => done(rawToBand(r.correct, r.total, 'listening'), r.minutes) }) },
      { skill: 'reading', desc: t('diag.rdesc'), start: (el, done, c) => Reading.run(el, { passages: [rd.diagnostic], minutes: 10, exam: true, ctx: c, onDone: (r) => done(rawToBand(r.correct, r.total, 'reading'), r.minutes) }) },
      { skill: 'writing', desc: t('diag.wdesc'), optional: true, start: (el, done, c) => Writing.run(el, { tasks: [{ ...wd.task2[9], task: 2, id: 'diag-w' }], minutes: 25, minOverride: 180, phrases: wd.phrases, ctx: c, onDone: (r) => done(r.results[0].analysis.band, r.minutes) }) },
      { skill: 'speaking', desc: t('diag.sdesc'), optional: true, start: (el, done, c) => Speaking.run(el, { items: sd.diagnostic.map((q) => ({ part: 1, q, max: 60 })), ctx: c, onDone: async (r) => { const a = analyseSpeaking(r.answers, await academicWords()); done(a.band ?? null, r.minutes); } }) }
    ],
    onFinish: (bands, overall, minutes) => {
      update((s) => { s.diagnosticDone = true; });
      const est = estimateOverall(bands);
      return addAttempt({ type: 'diagnostic', itemId: 'diagnostic', band: est ? est.band : null, minutes, estimated: true, details: { bands, overall, partial: !!(est && est.partial) } }, 100);
    }
  });
  return root;
}

export async function renderMock(ctx) {
  const [ld, rd, wd, sd] = await Promise.all([load('listening'), load('reading'), load('writing'), load('speaking')]);
  const lt = shuffle(ld.tests)[0];
  const rt = shuffle(rd.tests)[0];
  const t1 = shuffle(wd.task1)[0];
  const t2 = shuffle(wd.task2)[0];
  const topic = shuffle(sd.part1)[0];
  const card = shuffle(sd.part2)[0];
  const root = h('div', {});
  const intro = h('div', { class: 'panel stack-sm' },
    h('p', {}, t('mock.intro1')),
    h('ul', { class: 'tips' }, h('li', {}, t('mock.l')), h('li', {}, t('mock.r')), h('li', {}, t('mock.w')), h('li', {}, t('mock.s'))),
    h('div', { class: 'note warn' }, t('mock.warn')));
  runFlow(root, {
    kind: 'mock', title: t('mock.title'), intro, ctx,
    sections: [
      { skill: 'listening', desc: lt.title, start: (el, done, c) => Listening.run(el, { parts: lt.parts, exam: true, ctx: c, onDone: (r) => done(rawToBand(r.correct, r.total, 'listening'), r.minutes) }) },
      { skill: 'reading', desc: `${rt.title} · 60 min`, start: (el, done, c) => Reading.run(el, { passages: rt.passages, minutes: 60, exam: true, ctx: c, onDone: (r) => done(rawToBand(r.correct, r.total, 'reading'), r.minutes) }) },
      { skill: 'writing', desc: 'Task 1 + Task 2 · 60 min', start: (el, done, c) => Writing.run(el, { tasks: [{ ...t1, task: 1 }, { ...t2, task: 2 }], minutes: 60, exam: true, phrases: null, ctx: c, onDone: (r) => done(Writing.combineWriting(r.results[0].analysis.band, r.results[1].analysis.band), r.minutes) }) },
      { skill: 'speaking', desc: '11–14 min', start: (el, done, c) => Speaking.run(el, { items: [...topic.questions.map((q) => ({ part: 1, q, max: 60 })), { part: 2, q: card.title, card, prep: 60, max: 120 }, ...card.part3.map((q) => ({ part: 3, q, max: 90 }))], ctx: c, onDone: async (r) => { const a = analyseSpeaking(r.answers, await academicWords()); done(a.band ?? null, r.minutes); } }) }
    ],
    onFinish: (bands, overall, minutes) => {
      const est = estimateOverall(bands);
      return addAttempt({ type: 'mock', itemId: `mock:${lt.id}:${rt.id}`, band: est ? est.band : null, minutes, estimated: true, details: { bands, overall, partial: !!(est && est.partial) } }, 200);
    }
  });
  return root;
}
