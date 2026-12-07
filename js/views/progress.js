import { h, fmtBand, SKILL_HEX, download, toast, confirmDialog } from '../ui.js';
import { t, lang } from '../i18n.js';
import { getState, streak, level, BADGES, SKILLS, todayKey, exportJSON, importJSON } from '../store.js';
import { renderProgressChart } from '../charts.js';

const NAME = { listening: 'Listening', reading: 'Reading', writing: 'Writing', speaking: 'Speaking', vocab: 'Vocabulary', diagnostic: 'Diagnostic', mock: 'Mock exam' };

export function render() {
  const st = getState();
  const totalMin = Object.values(st.days).reduce((n, d) => n + (d.minutes || 0), 0);
  const activeDays = Object.values(st.days).filter((d) => d.count > 0).length;
  const lv = level();

  // Band points per skill, indexed by date
  const banded = st.attempts.filter((a) => SKILLS.includes(a.type) || a.type === 'diagnostic' || a.type === 'mock');
  const dayList = [...new Set(banded.map((a) => a.day))].sort();
  const points = { listening: [], reading: [], writing: [], speaking: [] };
  banded.forEach((a) => {
    const i = dayList.indexOf(a.day);
    if (SKILLS.includes(a.type) && typeof a.band === 'number') points[a.type].push({ i, band: a.band });
    if (a.details && a.details.bands) SKILLS.forEach((s) => { if (typeof a.details.bands[s] === 'number') points[s].push({ i, band: a.details.bands[s] }); });
  });
  const fmtDay = (k) => { const [, m, d] = k.split('-'); return `${+d}/${+m}`; };

  // Heatmap: last 12 weeks ending today
  const cells = [];
  const end = new Date();
  const start = new Date(); start.setDate(end.getDate() - 7 * 12 + 1);
  start.setDate(start.getDate() - start.getDay()); // align to Sunday
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const k = todayKey(d);
    const m = (st.days[k] && st.days[k].minutes) || 0;
    const goal = st.profile.dailyMinutes;
    const lvl = m === 0 ? 0 : m < goal * 0.34 ? 1 : m < goal * 0.67 ? 2 : m < goal ? 3 : 4;
    cells.push(h('span', { class: `l${lvl} ${k === todayKey() ? 'today' : ''}`, title: `${k}: ${Math.round(m)} min` }));
  }

  const fileIn = h('input', { type: 'file', accept: 'application/json,.json', class: 'hidden', onchange: async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const ok = await confirmDialog({ title: t('data.importTitle'), body: t('data.importBody'), ok: t('data.import'), cancel: t('common.cancel') });
    if (!ok) return;
    try { importJSON(await f.text()); toast(t('data.imported')); location.hash = '#/'; } catch (err) { toast(t('data.importError'), 4000); }
  } });

  const recent = st.attempts.slice(-25).reverse();
  return h('div', {},
    h('div', { class: 'page-head' }, h('h1', {}, t('progress.title')), h('p', {}, t('progress.sub'))),
    h('div', { class: 'kpis' },
      kpi(streak(), t('progress.streak')), kpi(Math.round(totalMin / 6) / 10, t('progress.hours')),
      kpi(activeDays, t('progress.days')), kpi(`${t('progress.lvl')} ${lv.n}`, `${st.xp} XP`)),
    h('section', { class: 'panel', style: { marginTop: '16px' } },
      h('h2', {}, t('progress.chart')),
      dayList.length ? h('div', {},
        h('div', { class: 'legend', style: { margin: '6px 0 10px' } }, SKILLS.map((s) => h('span', {}, h('span', { class: 'dot', style: { '--c': SKILL_HEX[s] } }), NAME[s])),
          h('span', { style: { color: 'var(--go-d)' } }, `- - ${t('home.goal')} ${fmtBand(st.profile.targetOverall)}`)),
        h('div', { class: 'chart-wrap', style: { border: '0', padding: '0', margin: '0' } }, renderProgressChart(points, st.profile.targetOverall, dayList.map(fmtDay))))
        : h('p', { class: 'muted' }, t('progress.noChart'))),
    h('section', { class: 'panel' },
      h('h2', {}, t('progress.calendar')),
      h('p', { class: 'small muted' }, t('progress.calendarSub', { min: st.profile.dailyMinutes })),
      h('div', { class: 'heat', 'aria-label': t('progress.calendar') }, cells)),
    h('section', { class: 'panel' },
      h('h2', {}, t('progress.badges')),
      h('div', { class: 'badges' }, BADGES.map((b) => h('div', { class: `badge ${st.badges[b.id] ? '' : 'locked'}` },
        h('div', { class: 'medal', style: { '--c': b.c } }, b.icon),
        h('div', { class: 'bn' }, t(`badge.${b.id}.n`)),
        h('div', { class: 'bd' }, t(`badge.${b.id}.d`)))))),
    h('section', { class: 'panel' },
      h('h2', {}, t('progress.history')),
      recent.length ? h('div', { style: { overflowX: 'auto' } }, h('table', { class: 'history' },
        h('thead', {}, h('tr', {}, h('th', {}, t('progress.date')), h('th', {}, t('progress.activity')), h('th', {}, t('progress.result')), h('th', {}, 'Band'))),
        h('tbody', {}, recent.map((a) => h('tr', {},
          h('td', {}, new Date(a.date).toLocaleDateString(lang() === 'es' ? 'es-MX' : 'en-CA', { day: 'numeric', month: 'short' })),
          h('td', {}, h('span', { class: 'dot', style: { '--c': SKILL_HEX[a.type] || '#0FBF94' } }), NAME[a.type] || a.type),
          h('td', {}, typeof a.raw === 'number' ? `${a.raw}/${a.total}` : `${Math.round(a.minutes || 0)} min`),
          h('td', { class: 'b' }, typeof a.band === 'number' ? `${a.estimated ? '≈' : ''}${fmtBand(a.band)}` : '–'))))))
        : h('p', { class: 'muted' }, t('progress.noHistory'))),
    h('section', { class: 'panel' },
      h('h2', {}, t('data.title')), h('p', { class: 'small muted' }, t('data.sub')),
      h('div', { class: 'btn-row' },
        h('button', { class: 'btn btn-ghost', onclick: () => download(`ielts-progress-${todayKey()}.json`, exportJSON()) }, t('data.export')),
        h('button', { class: 'btn btn-ghost', onclick: () => fileIn.click() }, t('data.import')), fileIn)));
}

function kpi(v, l) { return h('div', { class: 'kpi' }, h('div', { class: 'v' }, v), h('div', { class: 'l' }, l)); }
