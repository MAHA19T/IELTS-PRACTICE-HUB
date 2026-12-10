// Small DOM helpers, icons, toast, modal, confetti and timers.

export function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'style' && typeof v === 'object') {
      for (const [sk, sv] of Object.entries(v)) {
        if (sk.startsWith('--')) el.style.setProperty(sk, sv);
        else el.style[sk] = sv;
      }
    }
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'html') el.innerHTML = v;
    else if (v === true) el.setAttribute(k, '');
    else el.setAttribute(k, v);
  }
  append(el, children);
  return el;
}

function append(el, children) {
  for (const c of children.flat(Infinity)) {
    if (c === null || c === undefined || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
}

export function svgIcon(name, cls = '') {
  const span = document.createElement('span');
  span.innerHTML = ICONS[name] || '';
  const svg = span.firstElementChild;
  if (svg && cls) svg.setAttribute('class', cls);
  return svg || span;
}

export const ICONS = {
  listening: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a8 8 0 0 0-8 8v6a3 3 0 0 0 3 3h1a1 1 0 0 0 1-1v-6a1 1 0 0 0-1-1H6v-1a6 6 0 0 1 12 0v1h-2a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h1a3 3 0 0 0 3-3v-6a8 8 0 0 0-8-8z"/></svg>',
  reading: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5.5C5.5 4 8.5 4 11 5.5V20c-2.5-1.5-5.5-1.5-8 0zM13 5.5c2.5-1.5 5.5-1.5 8 0V20c-2.5-1.5-5.5-1.5-8 0z"/></svg>',
  writing: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15.2 4.2 4.6 4.6L9 19.6 3.6 21l1.4-5.4zM17 2.4a1.5 1.5 0 0 1 2.1 0l2.5 2.5a1.5 1.5 0 0 1 0 2.1l-1 1-4.6-4.6z"/></svg>',
  speaking: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a3.5 3.5 0 0 0-3.5 3.5v6a3.5 3.5 0 0 0 7 0v-6A3.5 3.5 0 0 0 12 2zM6 11a1 1 0 0 0-2 0 8 8 0 0 0 7 7.9V21H8.5a1 1 0 0 0 0 2h7a1 1 0 0 0 0-2H13v-2.1A8 8 0 0 0 20 11a1 1 0 0 0-2 0 6 6 0 0 1-12 0z"/></svg>',
  vocab: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h11a3 3 0 0 1 3 3v15H7a2 2 0 0 1-2-2zm2 2v12h10V6a1 1 0 0 0-1-1zm2 2h6v2H9zm0 4h6v2H9z"/></svg>',
  mock: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 2h2v20H5zm3 1h11l-2.5 4L19 11H8z"/></svg>',
  diagnostic: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm3.5 6.5-2 5-5 2 2-5z"/></svg>',
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15a1 1 0 0 0 1.5.9l12-7.5a1 1 0 0 0 0-1.7l-12-7.5A1 1 0 0 0 7 4.5z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4v16H6zm8 0h4v16h-4z"/></svg>',
  stop: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="5" width="14" height="14" rx="2"/></svg>',
  replay: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5V2L7 6l5 4V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7z"/></svg>',
  clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 10.4 3.2 3.2-1.4 1.4L11 13.2V6h2z"/></svg>',
  flame: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 1.5s1 3-1 5.5-5 4-5 8.5a6.5 6.5 0 0 0 13 0c0-3-1.5-5-2.5-6 0 2-1 3-2 3 1-4-2.5-11-2.5-11z" fill="currentColor"/></svg>',
  bolt: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2 4 14h6l-1 8 9-12h-6z" fill="#FFAE1A"/></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9.5 16.2-4.2-4.2-1.4 1.4 5.6 5.6 11-11-1.4-1.4z"/></svg>',
  back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.4 5.4 14 4l-8 8 8 8 1.4-1.4L8.8 12z"/></svg>',
  volume: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4zm12.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4z"/></svg>',
  lesson: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 1 8.5 12 14l9-4.5V16h2V8.5zM5 12.7v3.8c0 1.9 3.1 3.5 7 3.5s7-1.6 7-3.5v-3.8L12 16.2z"/></svg>',
  grammar: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 3h-2L2 19h2.3l1.4-4.2h5.6L12.7 19H15zM6.4 12.7 8.5 6.4l2.1 6.3zM17.2 9a3.8 3.8 0 0 0-3.2 1.6l1.6 1c.4-.5.9-.8 1.6-.8.9 0 1.6.6 1.6 1.4v.3l-1.9.1c-2 .2-3.2 1.2-3.2 2.8 0 1.6 1.2 2.7 2.9 2.7 1 0 1.7-.4 2.3-1V19H22v-5.8C22 10.7 20.1 9 17.2 9zm-.4 8c-.8 0-1.2-.4-1.2-1 0-.7.5-1 1.5-1.1l1.7-.1v.4c0 1-.9 1.8-2 1.8z"/></svg>',
  chevron: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.6 18.6 10 20l8-8-8-8-1.4 1.4 6.6 6.6z"/></svg>',
  sparkle: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.2 6.3L20.5 10l-6.3 2.2L12 18.5l-2.2-6.3L3.5 10l6.3-1.7zM19 15l1 3 3 1-3 1-1 3-1-3-3-1 3-1z"/></svg>'
};

export const SKILL_COLOR = {
  listening: 'var(--listen)', reading: 'var(--read)', writing: 'var(--write)', speaking: 'var(--speak)'
};
export const SKILL_HEX = { listening: '#FF4F79', reading: '#2F8CFF', writing: '#FFAE1A', speaking: '#7B4DFF' };

let toastTimer;
export function toast(msg, ms = 2600) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), ms);
}

/** Promise-based confirm dialog (no native alert/confirm). */
export function confirmDialog({ title, body, ok, cancel, danger = false }) {
  return new Promise((resolve) => {
    const root = document.getElementById('modal-root');
    const close = (v) => { root.innerHTML = ''; document.removeEventListener('keydown', onKey); resolve(v); };
    const onKey = (e) => { if (e.key === 'Escape') close(false); };
    const okBtn = h('button', { class: `btn ${danger ? 'btn-bad' : 'btn-go'}`, onclick: () => close(true) }, ok);
    const modal = h('div', { class: 'modal-back', onclick: (e) => { if (e.target === e.currentTarget) close(false); } },
      h('div', { class: 'modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
        h('h3', {}, title),
        body ? h('p', { class: 'muted' }, body) : null,
        h('div', { class: 'btn-row', style: { justifyContent: 'flex-end', marginTop: '14px' } },
          h('button', { class: 'btn btn-ghost', onclick: () => close(false) }, cancel),
          okBtn)));
    root.append(modal);
    document.addEventListener('keydown', onKey);
    okBtn.focus();
  });
}

export function fmtTime(sec) {
  const s = Math.max(0, Math.round(sec));
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, '0')}`;
}

export function fmtBand(b) {
  if (typeof b !== 'number') return '–';
  return b.toFixed(1);
}

/** Countdown timer that renders into an element. */
export class Timer {
  constructor(seconds, { onTick, onEnd } = {}) {
    this.total = seconds;
    this.left = seconds;
    this.onTick = onTick;
    this.onEnd = onEnd;
    this.started = null;
    this.id = null;
  }
  start() {
    if (this.id) return;
    this.started = this.started || Date.now();
    const t0 = Date.now() - (this.total - this.left) * 1000;
    this.id = setInterval(() => {
      this.left = this.total - (Date.now() - t0) / 1000;
      if (this.left <= 0) { this.left = 0; this.stop(); this.onTick && this.onTick(0); this.onEnd && this.onEnd(); return; }
      this.onTick && this.onTick(this.left);
    }, 250);
    this.onTick && this.onTick(this.left);
  }
  stop() { clearInterval(this.id); this.id = null; }
  elapsedMin() { return Math.round(((this.total - this.left) / 60) * 10) / 10; }
}

/** Stopwatch for activities without a limit. */
export class Stopwatch {
  constructor() { this.t0 = Date.now(); }
  minutes(cap = 120) { return Math.min(cap, Math.round(((Date.now() - this.t0) / 60000) * 10) / 10); }
}

export function timerEl(timer, label = '') {
  const el = h('span', { class: 'timer', role: 'timer', 'aria-label': label }, svgIcon('clock'), h('span', {}, fmtTime(timer.left)));
  const prevTick = timer.onTick;
  timer.onTick = (left) => {
    el.lastChild.textContent = fmtTime(left);
    el.classList.toggle('low', left < 60);
    prevTick && prevTick(left);
  };
  return el;
}

// ---------- Confetti (one celebratory moment) ----------
export function confetti() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = document.getElementById('confetti');
  if (!c) return;
  const ctx = c.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  c.width = innerWidth * dpr; c.height = innerHeight * dpr;
  ctx.scale(dpr, dpr);
  const colors = ['#FF4F79', '#2F8CFF', '#FFAE1A', '#7B4DFF', '#0FBF94'];
  const parts = Array.from({ length: 140 }, () => ({
    x: innerWidth / 2 + (Math.random() - .5) * 120,
    y: innerHeight * .35,
    vx: (Math.random() - .5) * 12,
    vy: -Math.random() * 12 - 4,
    w: 6 + Math.random() * 6, h: 8 + Math.random() * 8,
    r: Math.random() * Math.PI, vr: (Math.random() - .5) * .3,
    c: colors[Math.floor(Math.random() * colors.length)]
  }));
  let frames = 0;
  (function tick() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (const p of parts) {
      p.vy += .35; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.vx *= .99;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
      ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore();
    }
    if (++frames < 150) requestAnimationFrame(tick);
    else ctx.clearRect(0, 0, innerWidth, innerHeight);
  })();
}

export function escapeHTML(s) {
  return String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

export function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

export function download(filename, text, type = 'application/json') {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const a = h('a', { href: url, download: filename });
  document.body.append(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 500);
}
