import { h, svgIcon, shuffle, Stopwatch } from '../ui.js';
import { t } from '../i18n.js';
import { load } from '../data.js';
import { getState, update, addAttempt, todayKey } from '../store.js';
import { celebration } from '../components/finish.js';
import { ttsSupported, sayOnce } from '../speech.js';
import { learnBanner } from '../components/learnbanner.js';

const INTERVALS = [0, 1, 2, 4, 7, 14, 30]; // days per Leitner box

function addDays(n) { const d = new Date(); d.setDate(d.getDate() + n); return todayKey(d); }

export async function render(ctx, mode = 'cards') {
  const data = await load('vocab');
  const st = getState();
  const today = todayKey();
  const due = data.words.filter((w) => st.vocab[w.id] && st.vocab[w.id].due <= today);
  const fresh = data.words.filter((w) => !st.vocab[w.id]);
  const learned = data.words.filter((w) => st.vocab[w.id] && st.vocab[w.id].box >= 3).length;
  const deck = [...shuffle(due), ...fresh.slice(0, Math.max(0, 10 - due.length))].slice(0, 10);

  const page = h('div', {},
    h('a', { class: 'back', href: '#/practice' }, svgIcon('back'), t('nav.practice')),
    h('div', { class: 'page-head' }, h('h1', {}, t('vocab.title')), h('p', {}, t('vocab.intro'))),
    await learnBanner('vocabulary', t('vocab.title')),
    h('div', { class: 'kpis', style: { marginBottom: '16px' } },
      kpi(learned, t('vocab.learned')), kpi(due.length, t('vocab.due')), kpi(fresh.length, t('vocab.new')), kpi(data.words.length, t('vocab.total'))),
    h('div', { class: 'seg', style: { marginBottom: '14px' } },
      h('button', { 'aria-pressed': String(mode === 'cards'), onclick: () => { location.hash = '#/vocab'; } }, t('vocab.cards')),
      h('button', { 'aria-pressed': String(mode === 'quiz'), onclick: () => { location.hash = '#/vocab/quiz'; } }, t('vocab.quiz'))));
  const stage = h('div', {});
  page.append(stage);
  if (mode === 'quiz') runQuiz(stage, data.words);
  else if (!deck.length) stage.append(h('div', { class: 'panel' }, h('h3', {}, t('vocab.allDone')), h('p', { class: 'muted' }, t('vocab.allDoneBody'))));
  else runCards(stage, deck);
  return page;
}

function kpi(v, l) { return h('div', { class: 'kpi' }, h('div', { class: 'v' }, v), h('div', { class: 'l' }, l)); }

function runCards(stage, deck) {
  const sw = new Stopwatch();
  let i = 0; let known = 0;
  const show = () => {
    stage.innerHTML = '';
    if (i >= deck.length) return done();
    const w = deck[i];
    const card = h('button', { class: 'flash', 'aria-label': t('vocab.flip'), onclick: () => card.classList.toggle('flipped') },
      h('div', { class: 'flash-inner' },
        h('div', { class: 'flash-face flash-front' }, h('div', { class: 'tiny' }, w.pos), h('div', { class: 'word' }, w.w), h('div', { class: 'muted small' }, t('vocab.tapFlip'))),
        h('div', { class: 'flash-face flash-back' }, h('div', { class: 'es' }, w.es), h('div', {}, w.def), h('div', { class: 'ex' }, `“${w.ex}”`))));
    stage.append(
      h('p', { class: 'small muted', style: { fontWeight: 700 } }, `${i + 1} / ${deck.length}`),
      card,
      h('div', { class: 'btn-row', style: { marginTop: '18px', justifyContent: 'center' } },
        ttsSupported() ? h('button', { class: 'btn btn-ghost', onclick: () => sayOnce(`${w.w}. ${w.ex}`) }, svgIcon('volume'), t('vocab.listen')) : null,
        h('button', { class: 'btn btn-listen', onclick: () => rate(w, false) }, t('vocab.again')),
        h('button', { class: 'btn btn-go', onclick: () => rate(w, true) }, t('vocab.knew'))));
  };
  const rate = (w, ok) => {
    update((s) => {
      const cur = s.vocab[w.id] || { box: 0, seen: 0 };
      cur.box = ok ? Math.min(INTERVALS.length - 1, cur.box + 1) : 0;
      cur.due = addDays(ok ? INTERVALS[cur.box] : 0);
      cur.seen += 1;
      s.vocab[w.id] = cur;
    });
    if (ok) known += 1;
    i += 1;
    show();
  };
  const done = () => {
    const result = addAttempt({ type: 'vocab', itemId: 'cards', raw: known, total: deck.length, minutes: sw.minutes(30) }, deck.length + 5);
    stage.append(celebration({ title: t('vocab.sessionDone'), line: t('vocab.sessionLine', { k: known, n: deck.length }), result,
      actions: [h('a', { class: 'btn btn-ghost', href: '#/vocab/quiz' }, t('vocab.quiz')), h('a', { class: 'btn btn-go', href: '#/' }, t('common.home'))] }));
  };
  show();
}

function runQuiz(stage, words) {
  const sw = new Stopwatch();
  const qs = shuffle(words).slice(0, 10);
  let i = 0; let score = 0;
  const show = () => {
    stage.innerHTML = '';
    if (i >= qs.length) {
      const result = addAttempt({ type: 'vocab', itemId: 'quiz', raw: score, total: qs.length, minutes: sw.minutes(30) }, score * 2 + 5);
      stage.append(celebration({ title: `${score} / ${qs.length}`, line: t('vocab.quizLine'), result,
        actions: [h('a', { class: 'btn btn-ghost', href: '#/vocab' }, t('vocab.cards')), h('a', { class: 'btn btn-go', href: '#/' }, t('common.home'))] }));
      return;
    }
    const w = qs[i];
    const opts = shuffle([w, ...shuffle(words.filter((x) => x.id !== w.id)).slice(0, 3)]);
    const fb = h('p', { class: 'small', style: { minHeight: '1.5em', fontWeight: 700 } });
    const btns = opts.map((o) => h('button', { class: 'opt', onclick: () => {
      btns.forEach((b) => { b.disabled = true; });
      const ok = o.id === w.id;
      if (ok) score += 1;
      btns[opts.indexOf(w)].style.borderColor = 'var(--go)';
      btns[opts.indexOf(w)].style.background = 'var(--good-bg)';
      if (!ok) { btns[opts.indexOf(o)].style.borderColor = 'var(--bad)'; btns[opts.indexOf(o)].style.background = 'var(--bad-bg)'; }
      fb.textContent = ok ? t('quiz.correct') : `${w.w} = ${w.es}`;
      fb.style.color = ok ? 'var(--go-d)' : 'var(--bad)';
      setTimeout(() => { i += 1; show(); }, ok ? 800 : 1700);
    } }, h('span', {}, o.es)));
    stage.append(h('div', { class: 'panel stack-sm' },
      h('p', { class: 'small muted', style: { fontWeight: 700 } }, `${i + 1} / ${qs.length} · ${t('vocab.whatMeans')}`),
      h('div', { class: 'word num', style: { fontSize: '2rem', fontWeight: 800 } }, w.w),
      h('p', { class: 'muted', style: { fontStyle: 'italic' } }, `“${w.ex}”`),
      h('div', { class: 'opts' }, btns), fb));
  };
  show();
}
