// "Where am I?" summary: estimated overall band (even with sections missing),
// CEFR level and progress towards the learner's goal.
import { h, fmtBand } from '../ui.js';
import { t } from '../i18n.js';
import { estimateOverall, cefr, goalProgress } from '../store.js';

const LABEL = { listening: 'Listening', reading: 'Reading', writing: 'Writing', speaking: 'Speaking' };

export function levelSummary(bands, target, { dark = false } = {}) {
  const est = estimateOverall(bands);
  if (!est) return h('p', { class: dark ? 'hero-sub' : 'muted' }, t('level.none'));
  const lvl = cefr(est.band);
  const prog = goalProgress(est.band, target);
  return h('div', { class: `level-card ${dark ? 'dark' : ''}` },
    h('div', { class: 'level-top' },
      h('div', {},
        h('div', { class: 'level-band' }, fmtBand(est.band)),
        h('div', { class: 'level-label' }, est.partial ? t('level.partialBand') : t('level.overallBand'))),
      h('div', {},
        h('div', { class: 'level-cefr' }, lvl),
        h('div', { class: 'level-label' }, t('level.cefr', { lvl })))),
    h('div', { class: 'level-prog' },
      h('div', { class: 'level-row' }, h('strong', {}, t('level.progress', { target: fmtBand(target) })), h('strong', {}, `${prog.pct}%`)),
      h('div', { class: 'goal-bar', role: 'progressbar', 'aria-valuenow': prog.pct, 'aria-valuemin': 0, 'aria-valuemax': 100 }, h('div', { style: { width: `${prog.pct}%` } })),
      h('p', { class: 'level-label', style: { margin: '4px 0 0' } }, prog.gap > 0 ? t('level.gap', { gap: fmtBand(prog.gap), target: fmtBand(target) }) : t('level.reached'))),
    est.partial ? h('p', { class: 'level-label', style: { margin: '8px 0 0' } }, t('level.missing', { skills: est.missing.map((s) => LABEL[s]).join(', ') })) : null);
}
