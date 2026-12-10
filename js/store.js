// Local progress store. Everything lives in this browser (localStorage),
// with JSON export/import so a learner can move progress between devices.

const KEY = 'ielts-practice-hub.v1';
let memoryFallback = null;

const defaults = () => ({
  version: 1,
  onboarded: false,
  profile: {
    name: '',
    lang: (navigator.language || 'es').toLowerCase().startsWith('es') ? 'es' : 'en',
    targetOverall: 7.5,
    targetSection: 7,
    examDate: '',
    deadline: '',
    dailyMinutes: 60,
    accent: 'en-GB',
    createdAt: new Date().toISOString()
  },
  ai: { provider: 'none', key: '', model: '' },
  xp: 0,
  days: {},        // 'YYYY-MM-DD' -> { minutes, xp, count, goalBonus }
  attempts: [],    // see addAttempt()
  badges: {},      // id -> ISO date earned
  vocab: {},       // wordId -> { box, due, seen }
  lessons: {},     // lessonId -> { day, date, score, total }
  learnLang: 'both', // lesson language: 'es' | 'en' | 'both'
  diagnosticDone: false
});

let state = load();
const listeners = new Set();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaults();
    return merge(defaults(), JSON.parse(raw));
  } catch (e) {
    return memoryFallback || defaults();
  }
}

function merge(base, data) {
  const out = { ...base, ...data };
  out.profile = { ...base.profile, ...(data.profile || {}) };
  out.ai = { ...base.ai, ...(data.ai || {}) };
  return out;
}

export function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch (e) {
    memoryFallback = state;
  }
  listeners.forEach((fn) => fn(state));
}

export const getState = () => state;
export const onChange = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };

export function update(mutator) {
  mutator(state);
  save();
}

export function todayKey(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function dayEntry(key = todayKey()) {
  if (!state.days[key]) state.days[key] = { minutes: 0, xp: 0, count: 0, goalBonus: false };
  return state.days[key];
}

/**
 * Record a finished activity.
 * attempt = { type: 'listening'|'reading'|'writing'|'speaking'|'vocab'|'diagnostic'|'mock',
 *             itemId, band?, raw?, total?, minutes, estimated?, details? }
 * Returns { xpGained, newBadges, goalReached }.
 */
export function addAttempt(attempt, xp = 0) {
  const entry = {
    id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    date: new Date().toISOString(),
    day: todayKey(),
    ...attempt
  };
  state.attempts.push(entry);
  const d = dayEntry();
  d.minutes = Math.round((d.minutes + (attempt.minutes || 0)) * 10) / 10;
  d.count += 1;
  let gained = xp;
  let goalReached = false;
  if (!d.goalBonus && d.minutes >= state.profile.dailyMinutes) {
    d.goalBonus = true;
    gained += 50;
    goalReached = true;
  }
  d.xp += gained;
  state.xp += gained;
  const newBadges = evaluateBadges();
  save();
  return { xpGained: gained, newBadges, goalReached, attempt: entry };
}

export function updateAttempt(id, patch) {
  const a = state.attempts.find((x) => x.id === id);
  if (!a) return;
  Object.assign(a, patch);
  evaluateBadges();
  save();
}

export function addMinutes(minutes) {
  const d = dayEntry();
  d.minutes = Math.round((d.minutes + minutes) * 10) / 10;
  save();
}

/**
 * Record a finished lesson from the Learn section. XP only the first time;
 * study minutes count towards the daily goal and the streak every time.
 */
export function completeLesson(id, { minutes = 0, score = 0, total = 0, xp = 15 } = {}) {
  const first = !state.lessons[id];
  state.lessons[id] = { day: todayKey(), date: new Date().toISOString(), score, total };
  const d = dayEntry();
  d.minutes = Math.round((d.minutes + minutes) * 10) / 10;
  d.count += 1;
  let gained = first ? xp : 0;
  let goalReached = false;
  if (!d.goalBonus && d.minutes >= state.profile.dailyMinutes) {
    d.goalBonus = true;
    gained += 50;
    goalReached = true;
  }
  d.xp += gained;
  state.xp += gained;
  const newBadges = evaluateBadges();
  save();
  return { xpGained: gained, newBadges, goalReached, first };
}

export const lessonsDone = () => Object.keys(state.lessons || {}).length;
export const lessonDoneToday = () => Object.values(state.lessons || {}).some((x) => x.day === todayKey());

export function addXp(xp) {
  const d = dayEntry();
  d.xp += xp;
  state.xp += xp;
  save();
}

// ---------- Derived values ----------

export function streak() {
  let count = 0;
  const d = new Date();
  const active = (k) => state.days[k] && (state.days[k].count > 0 || state.days[k].minutes > 0);
  if (!active(todayKey(d))) d.setDate(d.getDate() - 1); // today not done yet: streak still alive from yesterday
  while (active(todayKey(d))) {
    count += 1;
    d.setDate(d.getDate() - 1);
  }
  return count;
}

export function practicedToday() {
  const d = state.days[todayKey()];
  return !!(d && d.count > 0);
}

export function level(xp = state.xp) {
  // Level n starts at 60 * (n-1)^2 XP: 0, 60, 240, 540, 960 ...
  const n = Math.floor(Math.sqrt(xp / 60)) + 1;
  const start = 60 * (n - 1) ** 2;
  const next = 60 * n ** 2;
  return { n, start, next, pct: Math.min(100, ((xp - start) / (next - start)) * 100) };
}

const SKILLS = ['listening', 'reading', 'writing', 'speaking'];
export { SKILLS };

/** Latest band per skill (from practice, diagnostic sections and mocks). */
export function latestBands() {
  const out = { listening: null, reading: null, writing: null, speaking: null };
  for (const a of state.attempts) {
    if (SKILLS.includes(a.type) && typeof a.band === 'number') out[a.type] = a.band;
    if ((a.type === 'diagnostic' || a.type === 'mock') && a.details && a.details.bands) {
      for (const s of SKILLS) if (typeof a.details.bands[s] === 'number') out[s] = a.details.bands[s];
    }
  }
  return out;
}

/** Recent average (last 3 results) per skill: smoother than a single attempt. */
export function recentBands(n = 3) {
  const lists = { listening: [], reading: [], writing: [], speaking: [] };
  for (const a of state.attempts) {
    if (SKILLS.includes(a.type) && typeof a.band === 'number') lists[a.type].push(a.band);
    if ((a.type === 'diagnostic' || a.type === 'mock') && a.details && a.details.bands) {
      for (const s of SKILLS) if (typeof a.details.bands[s] === 'number') lists[s].push(a.details.bands[s]);
    }
  }
  const out = {};
  for (const s of SKILLS) {
    const l = lists[s].slice(-n);
    out[s] = l.length ? roundHalf(l.reduce((x, y) => x + y, 0) / l.length) : null;
  }
  return out;
}

export function roundHalf(x) { return Math.round(x * 2) / 2; }

/** IELTS overall: mean of four, .25 rounds up to .5 and .75 rounds up to the next band. */
function ieltsRound(mean) {
  const floor = Math.floor(mean);
  const frac = mean - floor;
  if (frac < 0.25) return floor;
  if (frac < 0.75) return floor + 0.5;
  return floor + 1;
}

export function overallBand(bands) {
  const vals = SKILLS.map((s) => bands[s]);
  if (vals.some((v) => typeof v !== 'number')) return null;
  return ieltsRound(vals.reduce((a, b) => a + b, 0) / 4);
}

/**
 * Overall estimate from whatever sections have a band.
 * Returns { band, partial, missing: [skills] } or null when nothing is measured.
 */
export function estimateOverall(bands) {
  const have = SKILLS.filter((s) => typeof bands[s] === 'number');
  if (!have.length) return null;
  const band = ieltsRound(have.reduce((a, s) => a + bands[s], 0) / have.length);
  return { band, partial: have.length < 4, missing: SKILLS.filter((s) => typeof bands[s] !== 'number') };
}

/** Common European Framework (CEFR) level for an IELTS band. */
export function cefr(band) {
  if (typeof band !== 'number') return null;
  if (band >= 8.5) return 'C2';
  if (band >= 7) return 'C1';
  if (band >= 5.5) return 'B2';
  if (band >= 4) return 'B1';
  return 'A2';
}

/** How far a band is towards the goal: { pct (0-100), gap (bands still needed) }. */
export function goalProgress(band, target) {
  if (typeof band !== 'number' || !target) return null;
  return { pct: Math.max(0, Math.min(100, Math.round((band / target) * 100))), gap: Math.max(0, Math.round((target - band) * 2) / 2) };
}

export function countType(type) {
  return state.attempts.filter((a) => a.type === type).length;
}

export function doneItems(type) {
  return new Set(state.attempts.filter((a) => a.type === type).map((a) => a.itemId));
}

export function didTypeToday(type) {
  const k = todayKey();
  return state.attempts.some((a) => a.day === k && a.type === type);
}

// ---------- Badges ----------

export const BADGES = [
  { id: 'first', icon: '🚀', c: '#2F8CFF' },
  { id: 'diagnostic', icon: '🧭', c: '#0FBF94' },
  { id: 'streak3', icon: '🔥', c: '#FF7A1A' },
  { id: 'streak7', icon: '🔥', c: '#FF4F79' },
  { id: 'streak30', icon: '🏆', c: '#FFAE1A' },
  { id: 'listener', icon: '🎧', c: '#FF4F79' },
  { id: 'reader', icon: '📖', c: '#2F8CFF' },
  { id: 'writer', icon: '✍️', c: '#FFAE1A' },
  { id: 'speaker', icon: '🎙️', c: '#7B4DFF' },
  { id: 'vocab50', icon: '🧠', c: '#0FBF94' },
  { id: 'band7', icon: '⭐', c: '#FFAE1A' },
  { id: 'target', icon: '🎓', c: '#7B4DFF' },
  { id: 'mock', icon: '🏁', c: '#1F1A4D' },
  { id: 'scholar', icon: '📚', c: '#0FBF94' }
];

function evaluateBadges() {
  const earned = [];
  const give = (id) => {
    if (!state.badges[id]) { state.badges[id] = new Date().toISOString(); earned.push(id); }
  };
  if (state.attempts.length > 0 || lessonsDone() > 0) give('first');
  if (state.diagnosticDone) give('diagnostic');
  const s = streak();
  if (s >= 3) give('streak3');
  if (s >= 7) give('streak7');
  if (s >= 30) give('streak30');
  if (countType('listening') >= 5) give('listener');
  if (countType('reading') >= 5) give('reader');
  if (countType('writing') >= 5) give('writer');
  if (countType('speaking') >= 10) give('speaker');
  const vocabReviews = state.attempts.filter((a) => a.type === 'vocab').reduce((n, a) => n + (a.total || 0), 0);
  if (vocabReviews >= 50) give('vocab50');
  const lb = latestBands();
  if (SKILLS.some((k) => typeof lb[k] === 'number' && lb[k] >= 7)) give('band7');
  const ov = overallBand(lb);
  if (ov !== null && ov >= state.profile.targetOverall) give('target');
  if (countType('mock') >= 1) give('mock');
  if (lessonsDone() >= 10) give('scholar');
  return earned;
}

// ---------- Export / import / reset ----------

export function exportJSON() {
  const copy = JSON.parse(JSON.stringify(state));
  copy.ai.key = ''; // never export the API key
  return JSON.stringify(copy, null, 2);
}

export function importJSON(text) {
  const data = JSON.parse(text);
  if (!data || typeof data !== 'object' || !Array.isArray(data.attempts) || !data.profile) {
    throw new Error('invalid');
  }
  const keepKey = state.ai.key;
  state = merge(defaults(), data);
  if (!state.ai.key) state.ai.key = keepKey;
  save();
}

export function resetAll() {
  const lang = state.profile.lang;
  state = defaults();
  state.profile.lang = lang;
  save();
}
