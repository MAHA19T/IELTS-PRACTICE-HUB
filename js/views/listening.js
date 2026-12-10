import { h, svgIcon, toast, Stopwatch } from '../ui.js';
import { t } from '../i18n.js';
import { load, findListeningPart } from '../data.js';
import { renderGroups } from '../components/quiz.js';
import { createNarrator, ttsSupported, stopSpeaking } from '../speech.js';
import { rawToBand } from '../scoring.js';
import { addAttempt, doneItems } from '../store.js';
import { celebration } from '../components/finish.js';
import { learnBanner } from '../components/learnbanner.js';

export async function renderList() {
  const data = await load('listening');
  const done = doneItems('listening');
  return h('div', {},
    h('a', { class: 'back', href: '#/practice' }, svgIcon('back'), t('nav.practice')),
    h('div', { class: 'page-head' }, h('h1', {}, 'Listening'), h('p', {}, t('listen.intro'))),
    await learnBanner('listening', 'Listening'),
    !ttsSupported() ? h('div', { class: 'note warn' }, t('listen.noTts')) : null,
    data.tests.map((test) => h('div', { class: 'panel' },
      h('h2', {}, test.title),
      h('div', { class: 'rows' }, test.parts.map((p) => h('a', { class: 'row-link', href: `#/listening/${p.id}` },
        h('div', {}, h('div', { class: 'rt' }, `Part ${p.part} · ${p.title}`), h('div', { class: 'rm' }, `${p.groups.reduce((n, g) => n + g.questions.length, 0)} ${t('common.questions')} · ${p.context}`)),
        done.has(p.id) ? h('span', { class: 'tag done' }, t('common.done')) : h('span', { class: 'tag' }, t('common.new'))))),
      h('div', { class: 'btn-row', style: { marginTop: '14px' } },
        h('a', { class: 'btn btn-listen', href: `#/listening/test/${test.id}` }, svgIcon('play'), t('listen.fullTest'))))));
}

export async function renderPart(id, ctx) {
  const part = await findListeningPart(id);
  if (!part) return h('p', {}, t('common.notFound'));
  return practiceWrapper([part], id, `Part ${part.part} · ${part.title}`, ctx);
}

export async function renderTest(id, ctx) {
  const data = await load('listening');
  const test = data.tests.find((x) => x.id === id);
  if (!test) return h('p', {}, t('common.notFound'));
  return practiceWrapper(test.parts, test.id, test.title, ctx, true);
}

function practiceWrapper(parts, itemId, title, ctx, exam = false) {
  const page = h('div', {});
  const top = h('div', {});
  page.append(
    h('a', { class: 'back', href: '#/listening' }, svgIcon('back'), 'Listening'),
    h('div', { class: 'page-head' }, h('h1', {}, title), parts.length === 1 ? h('p', {}, parts[0].context) : h('p', {}, t('listen.testIntro'))),
    top);
  const body = h('div', {});
  page.append(body);
  run(body, {
    parts, exam, ctx,
    onDone: ({ correct, total, minutes }) => {
      const band = rawToBand(correct, total, 'listening');
      const result = addAttempt({ type: 'listening', itemId, raw: correct, total, band, minutes, estimated: total < 40 }, correct * 2 + 20 * parts.length);
      top.append(celebration({
        title: `${correct} / ${total}`,
        band,
        line: total < 40 ? t('listen.scaled') : t('listen.official'),
        result,
        actions: [h('a', { class: 'btn btn-ghost', href: '#/listening' }, t('common.more')), h('a', { class: 'btn btn-go', href: '#/' }, t('common.home'))]
      }));
      top.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
  return page;
}

/**
 * Runs one or more listening parts. opts: { parts, exam, onDone({correct,total,minutes}), ctx }
 */
export function run(container, { parts, exam = false, onDone, ctx }) {
  const sw = new Stopwatch();
  const quizzes = [];
  const narrators = [];
  let current = 0;
  const sections = parts.map((p, i) => buildPart(p, i));
  if (ctx) ctx.onLeave(() => { narrators.forEach((n) => n.stop()); stopSpeaking(); });

  const finishBtn = h('button', { class: 'btn btn-go btn-block', onclick: finish }, svgIcon('check'), t('quiz.check'));
  const nextBtn = h('button', { class: 'btn btn-listen btn-block', onclick: () => show(current + 1) }, t('listen.nextPart'));
  const footer = h('div', { style: { marginTop: '16px' } });
  container.append(...sections.map((s) => s.el), footer);
  show(0);

  function show(i) {
    current = i;
    narrators.forEach((n) => n.stop());
    sections.forEach((s, k) => s.el.classList.toggle('hidden', exam ? k !== i : false));
    footer.innerHTML = '';
    if (exam && i < sections.length - 1) footer.append(nextBtn);
    else footer.append(finishBtn);
    if (exam) window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function finish() {
    narrators.forEach((n) => n.stop());
    let correct = 0; let total = 0;
    quizzes.forEach((q) => { const r = q.check(); correct += r.correct; total += r.total; });
    sections.forEach((s) => { s.el.classList.remove('hidden'); s.reveal(); });
    footer.innerHTML = '';
    onDone && onDone({ correct, total, minutes: sw.minutes(90) });
  }

  function buildPart(part, idx) {
    const quiz = renderGroups(part.groups);
    quizzes.push(quiz);
    const narr = createNarrator(part.script, part.speakers, { rate: 0.95 });
    narrators.push(narr);
    let plays = 0;
    const wave = h('div', { class: 'wave', 'aria-hidden': 'true' }, Array.from({ length: 22 }, () => h('i')));
    const status = h('div', { class: 'player-meta' }, exam ? t('listen.examOnce') : t('listen.pressPlay'));
    const bar = h('div', { class: 'goal-bar', style: { margin: '6px 0 0', height: '8px' } }, h('div', { style: { width: '0%', background: 'var(--listen)' } }));
    const playBtn = h('button', { class: 'play-btn', 'aria-label': t('listen.play') }, svgIcon('play'));
    const speeds = [0.8, 0.95, 1.1];
    let speedIdx = 1;
    const speedBtn = h('button', { class: 'btn btn-ghost btn-sm', 'aria-label': t('listen.speed'), onclick: () => {
      speedIdx = (speedIdx + 1) % speeds.length;
      narr.rate = speeds[speedIdx]; // applies from the next sentence
      speedBtn.textContent = `${speeds[speedIdx]}×`;
    } }, '0.95×');
    const restartBtn = h('button', { class: 'btn btn-ghost btn-sm', onclick: () => { narr.restart(); setPlaying(true); } }, svgIcon('replay'), t('listen.restart'));

    function setPlaying(on) {
      wave.classList.toggle('on', on);
      playBtn.innerHTML = '';
      playBtn.append(svgIcon(on ? 'pause' : 'play'));
      playBtn.setAttribute('aria-label', on ? t('listen.pause') : t('listen.play'));
      status.textContent = on ? t('listen.playing') : status.textContent;
    }
    narr.onProgress = (p) => { bar.firstChild.style.width = `${Math.round(p * 100)}%`; };
    narr.onEnd = () => {
      setPlaying(false);
      bar.firstChild.style.width = '100%';
      status.textContent = exam ? t('listen.examEnded') : t('listen.ended');
      if (exam) playBtn.disabled = true;
    };
    playBtn.addEventListener('click', () => {
      if (!ttsSupported()) { toast(t('listen.noTts')); return; }
      if (narr.playing) { if (exam) return; narr.pause(); setPlaying(false); status.textContent = t('listen.paused'); return; }
      if (narr.paused) { narr.resume(); setPlaying(true); return; }
      if (exam && plays >= 1) return;
      plays += 1;
      narr.play();
      setPlaying(true);
    });

    const transcript = h('details', { class: 'panel hidden' },
      h('summary', { style: { fontWeight: 800, cursor: 'pointer' } }, t('listen.transcript')),
      h('div', { style: { marginTop: '10px' } }, part.script.map((ln) => h('div', { class: 'script-line' }, h('b', {}, `${(part.speakers[ln.s] || {}).name || ln.s}: `), ln.t))));
    const readInstead = !ttsSupported() ? h('button', { class: 'linkish', onclick: () => transcript.classList.remove('hidden') }, t('listen.readInstead')) : null;

    const el = h('section', { class: 'stack' },
      parts.length > 1 ? h('h2', {}, `Part ${part.part} · ${part.title}`) : null,
      parts.length > 1 ? h('p', { class: 'muted' }, part.context) : null,
      h('div', { class: 'player' }, playBtn,
        h('div', {}, wave, bar, h('div', { class: 'btn-row', style: { marginTop: '8px', justifyContent: 'space-between' } }, status,
          exam ? null : h('div', { class: 'btn-row' }, speedBtn, restartBtn)))),
      readInstead,
      h('div', { class: 'panel' }, quiz.el),
      transcript);
    return { el, reveal: () => transcript.classList.remove('hidden') };
  }
}
