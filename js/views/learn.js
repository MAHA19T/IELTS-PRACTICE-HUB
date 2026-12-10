// Learn section: bilingual lessons (Spanish / English / both) with a short
// check at the end. Content lives in data/lessons.json.
import { h, svgIcon, Stopwatch } from '../ui.js';
import { t, lang } from '../i18n.js';
import { getState, update, completeLesson } from '../store.js';
import { sayOnce, ttsSupported, stopSpeaking } from '../speech.js';
import { celebration } from '../components/finish.js';
import { loadLessons, findModule, moduleProgress, totalProgress, recommend, sibling, isDone } from '../lessons.js';

const ICON = { grammar: 'grammar', listening: 'listening', reading: 'reading', writing: 'writing', speaking: 'speaking', vocab: 'vocab' };
const PRACTICE = { listening: '#/listening', reading: '#/reading', writing: '#/writing', speaking: '#/speaking', vocab: '#/vocab', grammar: '#/writing' };
const SKILL_NAME = { listening: 'Listening', reading: 'Reading', writing: 'Writing', speaking: 'Speaking', grammar: 'Writing' };
const BTN = { grammar: 'btn-go', listening: 'btn-listen', reading: 'btn-read', writing: 'btn-write', speaking: 'btn-speak', vocab: '' };

const other = (l) => (l === 'es' ? 'en' : 'es');
const mode = () => getState().learnLang || 'both';
const tr = (pair) => (typeof pair === 'string' ? pair : pair[lang()] || pair.en);
const skillLabel = (mod) => (mod.skill === 'vocab' ? t('vocab.title') : SKILL_NAME[mod.skill]);

/** A bilingual {es, en} pair as one element, or two in "both" mode (interface language first). */
function bi(pair, tag = 'p', cls = '') {
  if (typeof pair === 'string') return h(tag, { class: cls }, pair);
  const m = mode();
  if (m !== 'both') return h(tag, { class: cls, lang: m }, pair[m]);
  const p = lang();
  return [h(tag, { class: cls, lang: p }, pair[p]), h(tag, { class: `${cls} alt`, lang: other(p) }, pair[other(p)])];
}

/** Table cell / option text: plain string, or a pair shown on one or two lines. */
function cellText(c) {
  if (typeof c === 'string') return c;
  const m = mode();
  if (m !== 'both') return c[m];
  const p = lang();
  return [h('span', { lang: p }, c[p]), h('span', { class: 'cell-alt', lang: other(p) }, c[other(p)])];
}

function speakable(text) {
  return text.replace(/^Q:\s*/, '').replace(/\s—\s?A:\s*/g, '. ').replace(/Text:\s*|Statement:\s*/g, '')
    .replace(/→/g, '. ').replace(/_{2,}/g, ' blank ').replace(/[|()]/g, ' ').replace(/\s+/g, ' ').trim();
}

function sayBtn(text) {
  if (!ttsSupported()) return null;
  return h('button', { class: 'say-btn', type: 'button', 'aria-label': t('learn.listen'), title: t('learn.listen'),
    onclick: () => sayOnce(speakable(text), { accent: getState().profile.accent || 'en-GB' }) }, svgIcon('volume'));
}

function markPlaceholders(line) {
  return line.split(/(\[[^\]]+\])/g).filter(Boolean).map((part) => (part.startsWith('[') ? h('span', { class: 'ph' }, part.slice(1, -1)) : part));
}

// ---------- Blocks ----------

function renderBlock(b) {
  const m = mode();
  switch (b.t) {
    case 'p': return h('div', { class: 'lb-p' }, bi(b, 'p'));
    case 'points': {
      const p = m === 'both' ? lang() : m;
      return h('ul', { class: 'lb-points' }, b[p].map((x, i) => h('li', {}, h('span', { lang: p }, x),
        m === 'both' ? h('span', { class: 'alt', lang: other(p) }, b[other(p)][i]) : null)));
    }
    case 'box': return h('aside', { class: 'lb-box' }, h('div', { class: 'lb-box-t' }, cellText(b.title)), bi(b, 'p'));
    case 'table': {
      const p = m === 'both' ? lang() : m;
      return h('div', { class: 'lb-table' }, h('table', { class: 'data-table' },
        h('thead', {}, h('tr', {}, b.head[p].map((x, i) => h('th', { scope: 'col' }, h('span', { lang: p }, x),
          m === 'both' ? h('span', { class: 'cell-alt', lang: other(p) }, b.head[other(p)][i]) : null)))),
        h('tbody', {}, b.rows.map((r) => h('tr', {}, r.map((c) => h('td', {}, cellText(c))))))));
    }
    case 'examples':
      return h('div', { class: 'lb-examples' }, b.items.map((it) => h('div', { class: 'ex' },
        sayBtn(it.en) || h('span', { class: 'ex-dot' }),
        h('div', {}, h('p', { class: 'ex-en', lang: 'en' }, it.en),
          it.note ? bi(it.note, 'p', 'ex-note') : (m !== 'en' && it.es ? h('p', { class: 'ex-es', lang: 'es' }, it.es) : null)))));
    case 'mistakes':
      return h('div', { class: 'lb-mistakes' }, b.items.map((it) => h('div', { class: 'mis' },
        h('div', { class: 'mis-pair' },
          h('div', { class: 'mis-wrong' }, h('span', { class: 'mis-tag' }, '✗ ', t('learn.wrongLabel')), h('del', { lang: 'en' }, it.wrong)),
          h('div', { class: 'mis-right' }, h('span', { class: 'mis-tag' }, '✓ ', t('learn.rightLabel')), h('ins', { lang: 'en' }, it.right), sayBtn(it.right))),
        bi({ es: it.es, en: it.en }, 'p', 'mis-why'))));
    case 'template':
      return h('div', { class: 'lb-template' }, h('div', { class: 'lb-template-t' }, cellText(b.title)),
        h('ul', {}, b.lines.map((line) => h('li', { lang: 'en' }, markPlaceholders(line)))));
    default: return null;
  }
}

// ---------- Hub ----------

export async function renderHub() {
  const data = await loadLessons();
  const tot = totalProgress(data);
  const rec = recommend(data);
  return h('div', { class: 'learn' },
    h('div', { class: 'page-head' }, h('h1', {}, t('learn.title')), h('p', {}, t('learn.sub'))),
    rec ? h('a', { class: `next-lesson m-${rec.mod.skill}`, href: `#/learn/${rec.mod.id}/${rec.lesson.id}` },
      h('span', { class: 'nl-icon' }, svgIcon(ICON[rec.mod.skill])),
      h('span', { class: 'nl-text' },
        h('span', { class: 'nl-kicker' }, t('learn.next')),
        h('span', { class: 'nl-title' }, tr(rec.lesson.title)),
        h('span', { class: 'nl-meta' }, `${tr(rec.mod.title)} · ${t('learn.min', { n: rec.lesson.minutes })} · ${t('learn.nextWhy')}`)),
      h('span', { class: 'nl-go' }, svgIcon('chevron')))
      : h('div', { class: 'note' }, t('learn.allDone')),
    h('div', { class: 'learn-total' },
      h('div', { class: 'level-row' }, h('span', {}, t('learn.progress', { done: tot.done, total: tot.total })), h('strong', {}, `${tot.pct}%`)),
      h('div', { class: 'goal-bar', role: 'progressbar', 'aria-valuenow': tot.pct, 'aria-valuemin': 0, 'aria-valuemax': 100 }, h('div', { style: { width: `${tot.pct}%` } }))),
    h('div', { class: 'grid grid-2 grid-3-lg' }, data.modules.map((mod) => {
      const pr = moduleProgress(mod);
      return h('a', { class: `tile m-${mod.skill}`, href: `#/learn/${mod.id}` },
        h('span', { class: 'tile-icon' }, svgIcon(ICON[mod.skill])),
        pr.done === pr.total ? h('span', { class: 'tile-done' }, svgIcon('check')) : null,
        h('h3', {}, tr(mod.title)),
        h('p', {}, tr(mod.desc)),
        h('div', { class: 'tile-prog' },
          h('div', { class: 'tp-bar' }, h('div', { style: { width: `${pr.pct}%` } })),
          h('span', {}, `${pr.done}/${pr.total}`)));
    })));
}

// ---------- Module ----------

export async function renderModule(id) {
  const data = await loadLessons();
  const mod = findModule(data, id);
  if (!mod) return h('p', {}, t('common.notFound'));
  const pr = moduleProgress(mod);
  return h('div', { class: `learn m-${mod.skill}` },
    h('a', { class: 'back', href: '#/learn' }, svgIcon('back'), t('learn.title')),
    h('div', { class: 'module-head' },
      h('span', { class: 'mh-icon' }, svgIcon(ICON[mod.skill])),
      h('div', {}, h('h1', {}, tr(mod.title)), h('p', {}, tr(mod.desc)))),
    h('div', { class: 'learn-total' },
      h('div', { class: 'level-row' }, h('span', {}, pr.done === pr.total ? t('learn.moduleDone') : t('learn.progress', { done: pr.done, total: pr.total })), h('strong', {}, `${pr.pct}%`)),
      h('div', { class: 'goal-bar mod-bar' }, h('div', { style: { width: `${pr.pct}%` } }))),
    h('ol', { class: 'lesson-list' }, mod.lessons.map((l, i) => h('li', {},
      h('a', { class: `row-link lesson-row ${isDone(l.id) ? 'is-done' : ''}`, href: `#/learn/${mod.id}/${l.id}` },
        h('span', { class: 'lr-n', 'aria-hidden': 'true' }, isDone(l.id) ? svgIcon('check') : String(i + 1)),
        h('div', {}, h('div', { class: 'rt' }, tr(l.title)), h('div', { class: 'rm' }, `${t('learn.lessonN', { n: i + 1 })} · ${t('learn.min', { n: l.minutes })}`)),
        isDone(l.id) ? h('span', { class: 'tag done' }, t('common.done')) : h('span', { class: 'tag' }, t('common.new')))))),
    h('div', { class: 'btn-row', style: { marginTop: '18px' } },
      h('a', { class: `btn ${BTN[mod.skill]}`, href: PRACTICE[mod.skill] }, svgIcon(ICON[mod.skill === 'grammar' ? 'writing' : mod.skill]), t('learn.practice', { skill: skillLabel(mod) }))));
}

// ---------- Lesson ----------

export async function renderLesson(moduleId, lessonId, ctx) {
  const data = await loadLessons();
  const mod = findModule(data, moduleId);
  const lesson = mod && mod.lessons.find((l) => l.id === lessonId);
  if (!lesson) return h('p', {}, t('common.notFound'));
  ctx.onLeave(stopSpeaking);

  const idx = mod.lessons.indexOf(lesson);
  const prev = sibling(mod, lesson.id, -1);
  const next = sibling(mod, lesson.id, 1);
  const sw = new Stopwatch();
  const answers = new Array(lesson.check.length).fill(null);
  let result = null;

  const root = h('div', { class: `learn lesson m-${mod.skill}` });

  const langSwitch = () => h('div', { class: 'lang-switch' },
    h('span', { class: 'tiny', id: 'learn-lang-lbl' }, t('learn.langLabel')),
    h('div', { class: 'seg', role: 'group', 'aria-labelledby': 'learn-lang-lbl' },
      [['es', 'Español'], ['en', 'English'], ['both', t('learn.langBoth')]].map(([v, label]) =>
        h('button', { type: 'button', 'aria-pressed': String(mode() === v), onclick: () => { update((s) => { s.learnLang = v; }); paint(true); } }, label))));

  function quiz() {
    const allAnswered = answers.every((a) => a !== null);
    const panel = h('section', { class: 'panel lesson-check', 'aria-labelledby': 'check-h' },
      h('h2', { id: 'check-h' }, t('learn.check')),
      h('p', { class: 'small muted' }, t('learn.checkSub')),
      lesson.check.map((q, qi) => {
        const picked = answers[qi];
        const state = picked === null ? '' : picked === q.answer ? 'correct' : 'wrong';
        return h('div', { class: `q ${state}` },
          h('span', { class: 'q-n' }, String(qi + 1)),
          h('div', {},
            h('div', { class: 'q-prompt' }, bi(q.q, 'div')),
            h('div', { class: 'opts' }, q.options.map((o, oi) => h('button', {
              type: 'button',
              class: `opt ${picked !== null && oi === q.answer ? 'is-right' : ''} ${picked === oi && oi !== q.answer ? 'is-wrong' : ''}`,
              'aria-pressed': String(picked === oi),
              disabled: picked !== null,
              onclick: () => { answers[qi] = oi; paint(true); }
            }, h('b', {}, String.fromCharCode(65 + oi)), h('span', {}, cellText(o))))),
            picked !== null ? h('div', { class: 'q-feedback', role: 'status' },
              h('strong', {}, picked === q.answer ? t('learn.correct') : t('learn.wrong')), ' ', bi(q.why, 'span')) : null));
      }),
      h('div', { class: 'btn-row', style: { marginTop: '14px' } },
        h('button', { class: `btn ${BTN[mod.skill] || ''}`, disabled: !allAnswered, onclick: finish }, svgIcon('check'), t('learn.finish')),
        !allAnswered ? h('span', { class: 'tiny' }, t('learn.answerAll')) : null));
    return panel;
  }

  function finish() {
    const score = lesson.check.reduce((n, q, i) => n + (answers[i] === q.answer ? 1 : 0), 0);
    const minutes = Math.max(1, Math.min(sw.minutes(), lesson.minutes * 2));
    result = { ...completeLesson(lesson.id, { minutes, score, total: lesson.check.length }), score };
    paint();
    requestAnimationFrame(() => { const c = root.querySelector('.celebrate'); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'center' }); });
  }

  function done() {
    const line = `${t('learn.score', { score: result.score, total: lesson.check.length })}${result.first ? '' : ` · ${t('learn.reviewed')}`}`;
    return celebration({
      title: t('learn.done'), line, result,
      actions: [
        next ? h('a', { class: 'btn btn-go', href: `#/learn/${mod.id}/${next.id}` }, t('learn.nextLesson'), svgIcon('chevron')) : null,
        h('a', { class: 'btn btn-ghost', href: `#/learn/${mod.id}` }, t('learn.backModule')),
        !next ? h('a', { class: 'btn btn-ghost', href: PRACTICE[mod.skill] }, t('learn.practice', { skill: skillLabel(mod) })) : null,
        h('button', { class: 'btn btn-ghost', onclick: () => { answers.fill(null); result = null; paint(); root.querySelector('.lesson-check')?.scrollIntoView({ block: 'start' }); } }, t('learn.again'))
      ].filter(Boolean)
    });
  }

  function paint(keepScroll = false) {
    const y = window.scrollY;
    root.innerHTML = '';
    const altTitle = mode() === 'both' ? lesson.title[other(lang())] : null;
    root.append(
      h('a', { class: 'back', href: `#/learn/${mod.id}` }, svgIcon('back'), tr(mod.title)),
      h('header', { class: 'lesson-head' },
        h('span', { class: 'mod-chip' }, svgIcon(ICON[mod.skill]), `${tr(mod.title)} · ${idx + 1}/${mod.lessons.length}`),
        h('h1', {}, mode() === 'en' ? lesson.title.en : mode() === 'es' ? lesson.title.es : tr(lesson.title)),
        altTitle ? h('p', { class: 'alt-title', lang: other(lang()) }, altTitle) : null,
        h('p', { class: 'tiny' }, t('learn.min', { n: lesson.minutes }), isDone(lesson.id) ? ` · ✓ ${t('common.done')}` : '')),
      langSwitch(),
      h('article', { class: 'panel lesson-body' }, lesson.blocks.map(renderBlock)),
      result ? done() : quiz(),
      h('nav', { class: 'lesson-nav', 'aria-label': tr(mod.title) },
        prev ? h('a', { class: 'btn btn-ghost btn-sm', href: `#/learn/${mod.id}/${prev.id}` }, svgIcon('back'), tr(prev.title)) : h('span'),
        next ? h('a', { class: 'btn btn-ghost btn-sm', href: `#/learn/${mod.id}/${next.id}` }, tr(next.title), svgIcon('chevron')) : h('span')));
    if (keepScroll) window.scrollTo(0, y);
  }

  paint();
  return root;
}
