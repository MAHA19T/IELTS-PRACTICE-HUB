import { h, svgIcon, toast, fmtTime, Stopwatch, shuffle } from '../ui.js';
import { t } from '../i18n.js';
import { load, academicWords } from '../data.js';
import { analyseSpeaking } from '../scoring.js';
import { startCapture, sttSupported, recordSupported, sayOnce, stopSpeaking, ttsSupported } from '../speech.js';
import { addAttempt, doneItems, getState, updateAttempt, roundHalf } from '../store.js';
import { celebration } from '../components/finish.js';
import { freeFeedback, aiBox } from '../components/feedback.js';
import { learnBanner } from '../components/learnbanner.js';
import { gradeSpeaking } from '../ai.js';

export async function renderHub() {
  const data = await load('speaking');
  const done = doneItems('speaking');
  return h('div', {},
    h('a', { class: 'back', href: '#/practice' }, svgIcon('back'), t('nav.practice')),
    h('div', { class: 'page-head' }, h('h1', {}, 'Speaking'), h('p', {}, t('speak.intro'))),
    await learnBanner('speaking', 'Speaking'),
    supportNote(),
    h('div', { class: 'panel' },
      h('h2', {}, t('speak.fullTitle')), h('p', { class: 'muted' }, t('speak.fullDesc')),
      h('a', { class: 'btn btn-speak', href: '#/speaking/full' }, svgIcon('speaking'), t('speak.startFull'))),
    h('div', { class: 'panel' }, h('h2', {}, 'Part 1'), h('p', { class: 'muted small' }, t('speak.p1info')),
      h('div', { class: 'rows' }, data.part1.map((x) => h('a', { class: 'row-link', href: `#/speaking/p1/${x.id}` },
        h('div', {}, h('div', { class: 'rt' }, x.topic), h('div', { class: 'rm' }, `${x.questions.length} ${t('common.questions')}`)),
        done.has(x.id) ? h('span', { class: 'tag done' }, t('common.done')) : h('span', { class: 'tag' }, '4–5 min'))))),
    h('div', { class: 'panel' }, h('h2', {}, 'Part 2 + Part 3'), h('p', { class: 'muted small' }, t('speak.p2info')),
      h('div', { class: 'rows' }, data.part2.map((x) => h('a', { class: 'row-link', href: `#/speaking/p2/${x.id}` },
        h('div', {}, h('div', { class: 'rt' }, x.title)),
        done.has(x.id) ? h('span', { class: 'tag done' }, t('common.done')) : h('span', { class: 'tag' }, '8–9 min'))))),
    h('details', { class: 'panel' }, h('summary', { style: { fontWeight: 800, cursor: 'pointer' } }, t('speak.phrases')),
      h('div', { class: 'grid grid-2', style: { marginTop: '10px' } }, data.phrases.map((g) => h('div', {}, h('strong', {}, g.label), h('ul', { class: 'tips small' }, g.items.map((x) => h('li', {}, x))))))));
}

function supportNote() {
  if (sttSupported()) return null;
  return h('div', { class: 'note warn' }, t('speak.noStt'));
}

export async function renderSession(kind, id, ctx) {
  const data = await load('speaking');
  let items = []; let title = ''; let itemId = id; let partLabel = kind;
  if (kind === 'p1') {
    const topic = data.part1.find((x) => x.id === id);
    if (!topic) return h('p', {}, t('common.notFound'));
    title = `Part 1 · ${topic.topic}`; partLabel = '1';
    items = topic.questions.map((q) => ({ part: 1, q, max: 60 }));
  } else if (kind === 'p2') {
    const card = data.part2.find((x) => x.id === id);
    if (!card) return h('p', {}, t('common.notFound'));
    title = 'Part 2 + Part 3'; partLabel = '2 and 3';
    items = [{ part: 2, q: card.title, card, prep: 60, max: 120 }, ...card.part3.map((q) => ({ part: 3, q, max: 90 }))];
  } else {
    const topic = shuffle(data.part1)[0];
    const card = shuffle(data.part2)[0];
    title = t('speak.fullTitle'); itemId = `full:${topic.id}:${card.id}`; partLabel = '1, 2 and 3';
    items = [...topic.questions.map((q) => ({ part: 1, q, max: 60 })), { part: 2, q: card.title, card, prep: 60, max: 120 }, ...card.part3.map((q) => ({ part: 3, q, max: 90 }))];
  }
  const top = h('div', {});
  const body = h('div', {});
  const page = h('div', {},
    h('a', { class: 'back', href: '#/speaking' }, svgIcon('back'), 'Speaking'),
    h('div', { class: 'page-head' }, h('h1', {}, title)),
    supportNote(), top, body);
  run(body, {
    items, ctx,
    onDone: async ({ answers, minutes }) => {
      const acad = await academicWords();
      const analysis = analyseSpeaking(answers, acad);
      const attempt = { type: 'speaking', itemId, minutes, estimated: true, details: { part: partLabel, answers: answers.length } };
      if (typeof analysis.band === 'number') attempt.band = analysis.band;
      const result = addAttempt(attempt, 30);
      body.innerHTML = '';
      top.append(celebration({
        title: t('speak.done'), band: analysis.band ?? undefined, line: analysis.insufficient ? t('speak.insufficient') : t('speak.freeLine'), result,
        actions: [h('a', { class: 'btn btn-ghost', href: '#/speaking' }, t('common.more')), h('a', { class: 'btn btn-go', href: '#/' }, t('common.home'))]
      }));
      top.append(h('div', { class: 'stack', style: { marginTop: '16px' } },
        h('h2', {}, t('fb.title')),
        aiBox('speaking', () => gradeSpeaking({ part: partLabel, questions: answers.map((a) => a.q), answers: answers.map((a) => a.transcript), metrics: analysis.metrics }), 'var(--speak)', (ai) => {
          if (typeof ai.band === 'number') updateAttempt(result.attempt.id, { band: roundHalf(ai.band), estimated: false });
          toast(t('fb.aiSaved'));
        }),
        freeFeedback('speaking', analysis, 'var(--speak)'),
        transcriptReview(answers)));
      top.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
  return page;
}

function transcriptReview(answers) {
  return h('div', { class: 'panel' }, h('h3', {}, t('speak.yourAnswers')),
    answers.map((a) => h('div', { class: 'corr' },
      h('strong', {}, `Part ${a.part}: ${a.q}`),
      h('span', {}, a.transcript || h('em', { class: 'muted' }, t('speak.empty'))),
      a.audioUrl ? h('audio', { controls: true, src: a.audioUrl, style: { width: '100%', marginTop: '4px' } }) : null,
      h('span', { class: 'tiny' }, `${fmtTime(a.seconds)} · ${a.transcript ? a.transcript.split(/\s+/).length : 0} ${t('fb.wordsUnit')}`))));
}

/**
 * items: [{ part, q, card?, prep?, max }]. onDone({ answers, minutes })
 */
export function run(container, { items, onDone, ctx }) {
  const sw = new Stopwatch();
  const answers = [];
  let idx = 0;
  let session = null;
  let tick = null;
  let prepTimer = null;
  let voiceOn = ttsSupported();
  const accent = getState().profile.accent || 'en-GB';

  const cleanup = () => { clearInterval(tick); clearInterval(prepTimer); stopSpeaking(); if (session) { session.stop(); session = null; } };
  if (ctx) ctx.onLeave(cleanup);

  const dots = h('div', { class: 'progress-dots', 'aria-hidden': 'true' }, items.map(() => h('span')));
  const voiceBtn = h('button', { class: 'btn btn-ghost btn-sm', onclick: () => { voiceOn = !voiceOn; voiceBtn.lastChild.textContent = voiceOn ? t('speak.voiceOn') : t('speak.voiceOff'); if (!voiceOn) stopSpeaking(); } }, svgIcon('volume'), h('span', {}, voiceOn ? t('speak.voiceOn') : t('speak.voiceOff')));
  const bar = h('div', { class: 'session-bar' }, h('span', { class: 'small', style: { fontWeight: 800 } }, ''), dots, ttsSupported() ? voiceBtn : null);
  const stage = h('div', { class: 'stack' });
  container.append(bar, stage);
  showItem();

  function updateDots() {
    [...dots.children].forEach((d, k) => { d.className = k < idx ? 'done' : k === idx ? 'on' : ''; });
    bar.firstChild.textContent = idx >= items.length ? t('speak.done') : `${t('speak.question')} ${idx + 1} / ${items.length}`;
  }

  function showItem() {
    cleanup();
    updateDots();
    const it = items[idx];
    stage.innerHTML = '';
    const examiner = h('div', { class: 'examiner' },
      h('div', { class: 'avatar', 'aria-hidden': 'true' }, 'E'),
      h('div', {},
        h('div', { class: 'tiny', style: { fontWeight: 800 } }, `Part ${it.part}`),
        h('div', { class: 'q-text' }, it.q),
        it.card ? h('div', { class: 'cue-card' },
          h('div', { style: { fontWeight: 800 } }, t('speak.youShouldSay')),
          h('ul', {}, it.card.bullets.map((b) => h('li', {}, b))),
          h('div', {}, it.card.final)) : null,
        ttsSupported() ? h('button', { class: 'linkish small', style: { marginTop: '8px' }, onclick: () => sayOnce(it.q, { accent, gender: 'f' }) }, t('speak.repeatQ')) : null));
    stage.append(examiner);
    if (voiceOn && it.part !== 2) setTimeout(() => sayOnce(it.q, { accent, gender: 'f' }), 250);
    if (it.prep) showPrep(it); else showMic(it);
  }

  function showPrep(it) {
    let left = it.prep;
    const clock = h('span', { class: 'timer' }, svgIcon('clock'), h('span', {}, fmtTime(left)));
    const notes = h('textarea', { class: 'editor', style: { minHeight: '120px' }, placeholder: t('speak.notes'), 'aria-label': t('speak.notes') });
    const go = h('button', { class: 'btn btn-speak', onclick: () => { clearInterval(prepTimer); prepBox.remove(); showMic(it, notes.value); } }, t('speak.startNow'));
    const prepBox = h('div', { class: 'panel stack-sm' }, h('div', { class: 'btn-row', style: { justifyContent: 'space-between' } }, h('strong', {}, t('speak.prep')), clock), notes, go);
    stage.append(prepBox);
    if (voiceOn) sayOnce(t('speak.prepSay'), { accent, gender: 'f' });
    prepTimer = setInterval(() => {
      left -= 1;
      clock.lastChild.textContent = fmtTime(left);
      if (left <= 0) { clearInterval(prepTimer); prepBox.remove(); showMic(it, notes.value); }
    }, 1000);
  }

  function showMic(it, notesText) {
    const typed = !sttSupported();
    const level = h('div', { class: 'level-meter', 'aria-hidden': 'true' }, h('div'));
    const elapsed = h('span', { class: 'timer' }, svgIcon('clock'), h('span', {}, `0:00 / ${fmtTime(it.max)}`));
    const label = h('div', { class: 'mic-label' }, typed ? t('speak.typedMode') : t('speak.tapToStart'));
    const transcriptEl = h('div', { class: 'transcript', 'aria-live': 'polite' }, h('span', { class: 'muted' }, t('speak.transcriptHere')));
    const typedArea = typed ? h('textarea', { class: 'editor', style: { minHeight: '140px' }, placeholder: t('speak.typeHere') }) : null;
    const nav = h('div', { class: 'btn-row' });
    let recording = false; let t0 = 0; let last = null; let fallback = null;

    const mic = h('button', { class: 'mic-btn', 'aria-label': t('speak.tapToStart'), onclick: toggle }, svgIcon('speaking'));
    const zone = h('div', { class: 'mic-zone' }, mic, label, level, elapsed);
    stage.append(...[
      notesText ? h('div', { class: 'note' }, h('strong', {}, t('speak.yourNotes')), h('div', { style: { whiteSpace: 'pre-wrap' } }, notesText)) : null,
      zone,
      typed ? typedArea : transcriptEl,
      nav].filter(Boolean));
    if (it.part === 2 && voiceOn) sayOnce(t('speak.startSay'), { accent, gender: 'f' });

    async function toggle() {
      if (!recording) {
        stopSpeaking();
        if (!recordSupported() && typed) { toast(t('speak.noMic')); return; }
        recording = true;
        mic.classList.add('rec');
        mic.setAttribute('aria-label', t('speak.tapToStop'));
        label.textContent = t('speak.recording');
        t0 = Date.now();
        try {
          session = await startCapture({
            lang: accent,
            onText: (fin, interim) => {
              transcriptEl.innerHTML = '';
              transcriptEl.append(...[fin ? h('span', {}, fin + ' ') : null, interim ? h('span', { class: 'interim' }, interim) : null].filter(Boolean));
            },
            onLevel: (v) => { level.firstChild.style.width = `${Math.round(v * 100)}%`; },
            onError: (code) => {
              const msg = { 'mic-denied': 'speak.micDenied', 'stt-denied': 'speak.sttDenied', 'mic-error': 'speak.micError', 'stt-network': 'speak.sttNetwork', 'stt-lang': 'speak.sttLang' }[code];
              if (msg) toast(t(msg), 6000);
            }
          });
        } catch (e) { toast(t('speak.micDenied'), 5000); }
        tick = setInterval(() => {
          const s = (Date.now() - t0) / 1000;
          elapsed.lastChild.textContent = `${fmtTime(s)} / ${fmtTime(it.max)}`;
          if (s >= it.max) toggle();
        }, 250);
      } else {
        recording = false;
        clearInterval(tick);
        mic.classList.remove('rec');
        mic.disabled = true;
        label.textContent = t('speak.processing');
        const res = session ? await session.stop() : { transcript: '', seconds: (Date.now() - t0) / 1000, pauses: 0, confidence: null, audioUrl: null };
        session = null;
        mic.disabled = false;
        label.textContent = t('speak.recorded');
        level.firstChild.style.width = '0%';
        last = res;
        if (!typed) {
          transcriptEl.innerHTML = '';
          if (res.transcript) transcriptEl.append(h('span', {}, res.transcript));
          else {
            // Recognition heard nothing (blocked mic, no Siri/dictation, noisy room):
            // let the learner type what they said so the answer still counts.
            fallback = h('textarea', { class: 'editor', style: { minHeight: '120px' }, placeholder: t('speak.typeHere'), 'aria-label': t('speak.typeHere') });
            transcriptEl.append(h('p', { class: 'small', style: { margin: '0 0 8px', fontWeight: 700 } }, t('speak.fallback')), fallback);
          }
        }
        showNav();
      }
    }

    function showNav() {
      nav.innerHTML = '';
      if (last && last.audioUrl) nav.append(h('audio', { controls: true, src: last.audioUrl, style: { width: '100%' } }));
      nav.append(
        h('button', { class: 'btn btn-ghost', onclick: () => { last = null; fallback = null; nav.innerHTML = ''; label.textContent = t('speak.tapToStart'); transcriptEl.innerHTML = ''; transcriptEl.append(h('span', { class: 'muted' }, t('speak.transcriptHere'))); } }, svgIcon('replay'), t('speak.retry')),
        h('button', { class: 'btn btn-speak', onclick: next }, idx < items.length - 1 ? t('speak.next') : t('speak.finish')));
    }

    if (typed) {
      // No speech recognition: learner speaks (optionally recorded) and types a summary of what they said.
      const doneTyped = h('button', { class: 'btn btn-speak', onclick: () => { last = last || { seconds: Math.max(20, (typedArea.value.split(/\s+/).length / 2.2)), pauses: 0, confidence: null, audioUrl: null }; next(); } }, idx < items.length - 1 ? t('speak.next') : t('speak.finish'));
      nav.append(doneTyped);
    }

    function next() {
      const transcript = typed ? typedArea.value.trim() : (last && last.transcript ? last.transcript : (fallback ? fallback.value.trim() : ''));
      const base = last || { seconds: 0, pauses: 0, confidence: null, audioUrl: null };
      answers.push({ part: it.part, q: it.q, transcript, seconds: base.seconds, pauses: base.pauses, confidence: base.confidence, audioUrl: base.audioUrl });
      if (idx < items.length - 1) { idx += 1; showItem(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
      else { cleanup(); idx = items.length; updateDots(); onDone && onDone({ answers, minutes: sw.minutes(60) }); }
    }
  }
}
