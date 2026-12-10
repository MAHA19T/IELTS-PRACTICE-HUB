// Learn section data: bilingual lessons in /data/lessons.json.
// Each module teaches one area (grammar, the four skills, vocabulary).
import { load } from './data.js';
import { getState, recentBands, todayKey, SKILLS } from './store.js';

export const loadLessons = () => load('lessons');

export function findModule(data, id) {
  return data.modules.find((m) => m.id === id) || null;
}

export function moduleForSkill(data, skill) {
  return data.modules.find((m) => m.skill === skill) || null;
}

export function isDone(lessonId) {
  return !!(getState().lessons || {})[lessonId];
}

export function moduleProgress(mod) {
  const done = mod.lessons.filter((l) => isDone(l.id)).length;
  return { done, total: mod.lessons.length, pct: Math.round((done / mod.lessons.length) * 100) };
}

export function totalProgress(data) {
  const all = data.modules.flatMap((m) => m.lessons);
  const done = all.filter((l) => isDone(l.id)).length;
  return { done, total: all.length, pct: all.length ? Math.round((done / all.length) * 100) : 0 };
}

/** Neighbouring lesson inside the same module (dir = 1 next, -1 previous). */
export function sibling(mod, lessonId, dir) {
  const i = mod.lessons.findIndex((l) => l.id === lessonId);
  return i < 0 ? null : mod.lessons[i + dir] || null;
}

/**
 * Next lesson to study: first unfinished lesson in the module of the weakest
 * section, then grammar, vocabulary and the other sections.
 */
export function recommend(data) {
  const bands = recentBands();
  const weakFirst = SKILLS.slice().sort((a, b) => (bands[a] ?? 0) - (bands[b] ?? 0));
  const order = [weakFirst[0], 'grammar', 'vocab', ...weakFirst.slice(1)];
  for (const skill of order) {
    const mod = moduleForSkill(data, skill);
    if (!mod) continue;
    const lesson = mod.lessons.find((l) => !isDone(l.id));
    if (lesson) return { mod, lesson };
  }
  return null;
}

/** The lesson finished most recently today, if any. */
export function doneToday(data) {
  const st = getState().lessons || {};
  let best = null;
  for (const mod of data.modules) {
    for (const lesson of mod.lessons) {
      const r = st[lesson.id];
      if (r && r.day === todayKey() && (!best || r.date > best.date)) best = { mod, lesson, date: r.date };
    }
  }
  return best;
}
