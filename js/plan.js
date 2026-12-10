// Builds today's study plan from the daily time budget, the weakest skill
// and what the learner has already practised.
import { load } from './data.js';
import { getState, recentBands, didTypeToday, doneItems, SKILLS, todayKey } from './store.js';
import { t, lang } from './i18n.js';
import { loadLessons, recommend, doneToday } from './lessons.js';

function nextUndone(list, type) {
  const done = doneItems(type);
  return list.find((x) => !done.has(x.id)) || list[Math.floor(Date.now() / 86400000) % list.length];
}

export async function todayPlan() {
  const st = getState();
  const [L, R, W, S] = await Promise.all([load('listening'), load('reading'), load('writing'), load('speaking')]);
  const parts = L.tests.flatMap((x) => x.parts);
  const passages = R.tests.flatMap((x) => x.passages);
  const mins = st.profile.dailyMinutes || 60;
  const bands = recentBands();
  const weakest = SKILLS.slice().sort((a, b) => (bands[a] ?? 0) - (bands[b] ?? 0))[0];
  const dayNum = Math.floor(new Date(todayKey()).getTime() / 86400000);
  const even = dayNum % 2 === 0;

  const make = {
    listening: () => { const p = nextUndone(parts, 'listening'); return { type: 'listening', title: `Listening · Part ${p.part}`, meta: p.title, minutes: 15, href: `#/listening/${p.id}` }; },
    reading: () => { const p = nextUndone(passages, 'reading'); return { type: 'reading', title: 'Reading', meta: p.title, minutes: 20, href: `#/reading/${p.id}` }; },
    writing1: () => { const x = nextUndone(W.task1, 'writing'); return { type: 'writing', title: 'Writing · Task 1', meta: x.title, minutes: 20, href: `#/writing/${x.id}` }; },
    writing2: () => { const x = nextUndone(W.task2, 'writing'); return { type: 'writing', title: 'Writing · Task 2', meta: x.kind, minutes: 40, href: `#/writing/${x.id}` }; },
    speaking: () => {
      if (even) { const x = nextUndone(S.part1, 'speaking'); return { type: 'speaking', title: 'Speaking · Part 1', meta: x.topic, minutes: 10, href: `#/speaking/p1/${x.id}` }; }
      const x = nextUndone(S.part2, 'speaking'); return { type: 'speaking', title: 'Speaking · Part 2 + 3', meta: x.title, minutes: 15, href: `#/speaking/p2/${x.id}` };
    },
    vocab: () => ({ type: 'vocab', title: t('vocab.title'), meta: t('plan.vocabMeta'), minutes: 10, href: '#/vocab' })
  };

  let items;
  if (!st.diagnosticDone) {
    items = [{ type: 'diagnostic', title: t('diag.title'), meta: t('plan.diagMeta'), minutes: 35, href: '#/diagnostic' }, make.vocab()];
  } else if (mins <= 30) {
    const w = weakest === 'writing' ? make.writing1() : make[weakest]();
    items = [w, make.vocab()];
  } else if (even) {
    items = [make.listening(), make.reading(), make.speaking(), make.vocab()];
  } else {
    const writeDay = Math.floor(dayNum / 2) % 3 === 0 ? make.writing1() : make.writing2();
    items = [writeDay, make.speaking(), make.vocab()];
    if (writeDay.minutes === 20) items.splice(1, 0, make.listening());
  }
  if (st.diagnosticDone && mins >= 90) {
    const extra = weakest === 'writing' ? make.writing1() : make[weakest]();
    if (!items.some((i) => i.href === extra.href)) items.push({ ...extra, extra: true });
  }
  // A short lesson from the Learn section: the one finished today, or the next recommended one.
  try {
    const lessons = await loadLessons();
    const pick = doneToday(lessons) || recommend(lessons);
    if (pick) {
      const item = { type: 'lesson', title: `${t('nav.learn')} · ${pick.mod.title[lang()]}`, meta: pick.lesson.title[lang()],
        minutes: pick.lesson.minutes, href: `#/learn/${pick.mod.id}/${pick.lesson.id}`, done: !!pick.date };
      items.splice(st.diagnosticDone ? 0 : 1, 0, item);
    }
  } catch (e) { /* lessons are optional in the plan */ }
  return items.map((i) => ({ ...i, done: i.done ?? didTypeToday(i.type) }));
}
