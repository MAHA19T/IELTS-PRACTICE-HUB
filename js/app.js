// App shell: hash router, top bar, language and service worker.
import { h, svgIcon } from './ui.js';
import { t, lang, setLang, applyStatic, onLangChange } from './i18n.js';
import { getState, onChange, streak, practicedToday } from './store.js';
import * as Home from './views/home.js';
import * as Practice from './views/practice.js';
import * as Listening from './views/listening.js';
import * as Reading from './views/reading.js';
import * as Writing from './views/writing.js';
import * as Speaking from './views/speaking.js';
import * as Vocab from './views/vocab.js';
import * as Flows from './views/flows.js';
import * as Progress from './views/progress.js';
import * as Settings from './views/settings.js';
import * as Onboarding from './views/onboarding.js';
import * as Learn from './views/learn.js';

const routes = [
  [/^$/, () => Home.render(), 'home'],
  [/^onboarding$/, () => Onboarding.render(), null],
  [/^learn$/, () => Learn.renderHub(), 'learn'],
  [/^learn\/([\w-]+)$/, (m) => Learn.renderModule(m[1]), 'learn'],
  [/^learn\/([\w-]+)\/([\w-]+)$/, (m, ctx) => Learn.renderLesson(m[1], m[2], ctx), 'learn'],
  [/^practice$/, () => Practice.render(), 'practice'],
  [/^diagnostic$/, (m, ctx) => Flows.renderDiagnostic(ctx), 'practice'],
  [/^mock$/, (m, ctx) => Flows.renderMock(ctx), 'practice'],
  [/^listening$/, () => Listening.renderList(), 'practice'],
  [/^listening\/test\/([\w-]+)$/, (m, ctx) => Listening.renderTest(m[1], ctx), 'practice'],
  [/^listening\/([\w-]+)$/, (m, ctx) => Listening.renderPart(m[1], ctx), 'practice'],
  [/^reading$/, () => Reading.renderList(), 'practice'],
  [/^reading\/test\/([\w-]+)$/, (m, ctx) => Reading.renderTest(m[1], ctx), 'practice'],
  [/^reading\/([\w-]+)$/, (m, ctx) => Reading.renderPassage(m[1], ctx), 'practice'],
  [/^writing$/, () => Writing.renderList(), 'practice'],
  [/^writing\/([\w-]+)$/, (m, ctx) => Writing.renderTask(m[1], ctx), 'practice'],
  [/^speaking$/, () => Speaking.renderHub(), 'practice'],
  [/^speaking\/full$/, (m, ctx) => Speaking.renderSession('full', null, ctx), 'practice'],
  [/^speaking\/(p1|p2)\/([\w-]+)$/, (m, ctx) => Speaking.renderSession(m[1], m[2], ctx), 'practice'],
  [/^vocab$/, (m, ctx) => Vocab.render(ctx, 'cards'), 'practice'],
  [/^vocab\/quiz$/, (m, ctx) => Vocab.render(ctx, 'quiz'), 'practice'],
  [/^progress$/, () => Progress.render(), 'progress'],
  [/^settings$/, () => Settings.render(), 'settings']
];

let leaveHandlers = [];
let renderToken = 0;
const view = document.getElementById('view');

async function router() {
  const path = location.hash.replace(/^#\/?/, '').replace(/\/$/, '');
  const st = getState();
  if (!st.onboarded && path !== 'onboarding') { location.replace('#/onboarding'); return; }

  leaveHandlers.forEach((fn) => { try { fn(); } catch (e) { /* ignore */ } });
  leaveHandlers = [];
  const ctx = { onLeave: (fn) => leaveHandlers.push(fn) };
  const token = ++renderToken;

  let match = null; let route = null;
  for (const r of routes) { const m = path.match(r[0]); if (m) { match = m; route = r; break; } }
  document.querySelectorAll('#tabbar a').forEach((a) => {
    if (route && a.dataset.tab === route[2]) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  document.getElementById('tabbar').classList.toggle('hidden', path === 'onboarding');

  let node;
  try {
    node = route ? await route[1](match, ctx) : h('div', { class: 'panel' }, h('h2', {}, t('common.notFound')), h('a', { href: '#/' }, t('common.home')));
  } catch (err) {
    console.error(err);
    node = h('div', { class: 'note bad' }, t('common.loadError'), ' ', h('button', { class: 'linkish', onclick: () => router() }, t('common.retry')));
  }
  if (token !== renderToken) return; // a newer navigation happened while loading
  view.innerHTML = '';
  view.append(node);
  window.scrollTo(0, 0);
  view.focus({ preventScroll: true });
  renderTopbar();
}

function renderTopbar() {
  const st = getState();
  const el = document.getElementById('topstats');
  const s = streak();
  el.innerHTML = '';
  el.append(
    h('a', { class: `stat-pill flame ${practicedToday() ? '' : 'off'}`, href: '#/progress', title: t('top.streak'), 'aria-label': `${t('top.streak')}: ${s}` }, svgIcon('flame'), String(s)),
    h('a', { class: 'stat-pill', href: '#/progress', title: 'XP', 'aria-label': `${st.xp} XP` }, svgIcon('bolt'), String(st.xp)),
    h('button', { class: 'lang-btn', 'aria-label': t('top.lang'), onclick: () => setLang(lang() === 'es' ? 'en' : 'es') }, lang() === 'es' ? 'EN' : 'ES'));
}

onChange(() => renderTopbar());
onLangChange(() => { applyStatic(); router(); });
window.addEventListener('hashchange', router);

applyStatic();
router();

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => { /* preview hosts may block service workers */ });
}
