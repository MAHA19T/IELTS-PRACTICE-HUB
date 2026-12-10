import { h, svgIcon, fmtBand, SKILL_COLOR } from '../ui.js';
import { t } from '../i18n.js';
import { getState, recentBands, estimateOverall, cefr, goalProgress, streak, level, todayKey, SKILLS } from '../store.js';
import { todayPlan } from '../plan.js';

const NAME = { listening: 'Listening', reading: 'Reading', writing: 'Writing', speaking: 'Speaking' };
const TILE = { listening: 'listen', reading: 'read', writing: 'write', speaking: 'speak' };
const LOW = 4; const HIGH = 9;
const pos = (b) => ((Math.min(HIGH, Math.max(LOW, b)) - LOW) / (HIGH - LOW)) * 100;

export function track(bands, target) {
  const ticks = [4, 5, 6, 7, 8, 9];
  return h('div', { class: 'track', role: 'img', 'aria-label': SKILLS.map((s) => `${NAME[s]} ${fmtBand(bands[s])}`).join(', ') },
    h('div', { style: { position: 'relative' } },
      SKILLS.map((s) => {
        const b = bands[s];
        const fill = h('div', { class: 'lane-fill', style: { width: '0%', '--c': SKILL_COLOR[s], background: SKILL_COLOR[s] } },
          typeof b === 'number' ? h('span', { class: 'band-dot' }, fmtBand(b)) : null);
        requestAnimationFrame(() => requestAnimationFrame(() => { fill.style.width = typeof b === 'number' ? `${Math.max(8, pos(b))}%` : '0%'; }));
        return h('div', { class: 'lane' }, h('span', { class: 'lane-name' }, NAME[s]),
          h('div', { class: 'lane-bar' }, typeof b === 'number' ? fill : h('span', { class: 'lane-empty' }, t('home.noData'))));
      }),
      h('div', { class: 'finish', style: { left: `calc(74px + (100% - 74px) * ${pos(target) / 100})` } },
        h('span', { class: 'finish-flag' }, `${t('home.goal')} ${fmtBand(target)}`))),
    h('div', { class: 'track-scale' }, h('span'), h('div', { class: 'ticks' }, ticks.map((n) => h('span', { style: { left: `${pos(n)}%` } }, n)))));
}

export async function render() {
  const st = getState();
  const bands = recentBands();
  const est = estimateOverall(bands);
  const prog = est ? goalProgress(est.band, st.profile.targetOverall) : null;
  const s = streak();
  const lv = level();
  const today = st.days[todayKey()] || { minutes: 0 };
  const goalPct = Math.min(100, (today.minutes / st.profile.dailyMinutes) * 100);
  const plan = await todayPlan();

  let countdown = null;
  if (st.profile.examDate) {
    const days = Math.ceil((new Date(`${st.profile.examDate}T09:00:00`) - new Date()) / 86400000);
    countdown = days >= 0 ? t('home.daysLeft', { n: days }) : t('home.examPast');
  }
  let deadline = null;
  if (st.profile.deadline) {
    const dd = Math.ceil((new Date(`${st.profile.deadline}T23:59:00`) - new Date()) / 86400000);
    if (dd >= 0) deadline = t('home.deadlineLeft', { n: dd });
  }

  const hello = st.profile.name ? t('home.helloName', { name: st.profile.name }) : t('home.hello');
  return h('div', {},
    h('section', { class: 'hero' },
      h('p', { class: 'hero-sub', style: { marginBottom: '2px' } }, hello),
      h('h1', {}, t('home.title', { target: fmtBand(st.profile.targetOverall) })),
      h('p', { class: 'hero-sub' }, countdown || t('home.setDate'), deadline ? ` ${deadline}` : ''),
      track(bands, st.profile.targetOverall),
      h('div', { class: 'hero-foot' },
        h('div', { class: 'hero-stat' }, h('div', { class: 'overall-big' }, est ? fmtBand(est.band) : '–'),
          h('div', { class: 'overall-label' }, est ? `${est.partial ? t('home.overallPartial') : t('home.overall')} · ${cefr(est.band)}` : t('home.overall'))),
        h('div', { class: 'hero-stat' }, h('div', { class: 'hs-v' }, s), h('div', { class: 'overall-label' }, t('home.streakDays'))),
        h('div', { class: 'hero-stat' }, h('div', { class: 'hs-v' }, `${Math.round(today.minutes)}`, h('small', {}, `/${st.profile.dailyMinutes}`)), h('div', { class: 'overall-label' }, t('home.minToday')))),
      prog ? h('div', { class: 'hero-goal' },
        h('div', { class: 'level-row' }, h('span', {}, t('level.progress', { target: fmtBand(st.profile.targetOverall) })), h('strong', {}, `${prog.pct}%`)),
        h('div', { class: 'goal-bar', role: 'progressbar', 'aria-valuenow': prog.pct, 'aria-valuemin': 0, 'aria-valuemax': 100 }, h('div', { style: { width: `${prog.pct}%` } })),
        h('div', { class: 'overall-label' }, prog.gap > 0 ? t('level.gap', { gap: fmtBand(prog.gap), target: fmtBand(st.profile.targetOverall) }) : t('level.reached'),
          est.partial ? ` ${t('level.missingShort', { skills: est.missing.map((k) => NAME[k]).join(', ') })}` : '')) : null),

    !st.diagnosticDone ? h('div', { class: 'panel', style: { marginTop: '16px', borderColor: '#B9EEDD', background: 'var(--good-bg)' } },
      h('h2', {}, t('home.diagTitle')), h('p', { class: 'muted' }, t('home.diagBody')),
      h('a', { class: 'btn btn-go', href: '#/diagnostic' }, svgIcon('diagnostic'), t('home.diagCta'))) : null,

    h('div', { class: 'grid grid-2', style: { marginTop: '16px', alignItems: 'start' } },
      h('section', { class: 'panel' },
        h('h2', {}, t('home.planTitle')),
        h('p', { class: 'small muted', style: { margin: 0 } }, t('home.planSub', { min: st.profile.dailyMinutes })),
        h('div', { class: 'goal-bar', role: 'progressbar', 'aria-valuenow': Math.round(goalPct), 'aria-valuemin': 0, 'aria-valuemax': 100 }, h('div', { style: { width: `${goalPct}%` } })),
        h('p', { class: 'tiny', style: { marginBottom: '12px' } }, goalPct >= 100 ? t('home.goalDone') : t('home.goalLeft', { n: Math.max(0, Math.round(st.profile.dailyMinutes - today.minutes)) })),
        h('ul', { class: 'plan-list' }, plan.map((it) => h('li', {}, h('a', { class: `plan-item ${it.done ? 'done' : ''}`, href: it.href, style: { '--c': it.type === 'vocab' || it.type === 'diagnostic' ? 'var(--go)' : it.type === 'lesson' ? 'var(--ink)' : SKILL_COLOR[it.type] } },
          h('span', { class: 'pi-ic' }, svgIcon(it.type === 'diagnostic' ? 'diagnostic' : it.type)),
          h('span', {}, h('div', { class: 'pi-title' }, it.title), h('div', { class: 'pi-meta' }, `${it.meta} · ${it.minutes} min`)),
          h('span', { class: 'pi-check', 'aria-label': it.done ? t('common.done') : '' }, it.done ? svgIcon('check') : null)))))),
      h('section', { class: 'panel' },
        h('h2', {}, t('home.levelTitle', { n: lv.n })),
        h('div', { class: 'goal-bar' }, h('div', { style: { width: `${lv.pct}%`, background: 'linear-gradient(90deg, var(--speak), #A58BFF)' } })),
        h('p', { class: 'tiny' }, t('home.xpToNext', { xp: st.xp, next: lv.next })),
        h('div', { class: 'grid mini-tiles', style: { marginTop: '12px' } },
          SKILLS.map((sk) => h('a', { class: `tile ${TILE[sk]}`, href: `#/${sk}` },
            h('span', { class: 'tile-icon' }, svgIcon(sk)),
            h('span', { class: 'tile-band' }, fmtBand(bands[sk])),
            h('h3', {}, NAME[sk])))))));
}
