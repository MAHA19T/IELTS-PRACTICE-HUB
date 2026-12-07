// End-of-activity celebration: score, XP gained, new badges.
import { h, confetti, fmtBand } from '../ui.js';
import { t } from '../i18n.js';
import { BADGES, cefr } from '../store.js';

export function celebration({ title, band, line, result, actions = [] }) {
  const badges = (result && result.newBadges) || [];
  const el = h('div', { class: 'celebrate' },
    h('h2', { style: { color: '#fff' } }, title),
    typeof band === 'number' ? h('div', { class: 'overall-big', style: { margin: '6px 0' } }, fmtBand(band)) : null,
    typeof band === 'number' ? h('div', { class: 'stat-pill', style: { margin: '0 auto 8px', display: 'inline-flex' } }, t('level.cefrChip', { lvl: cefr(band) })) : null,
    line ? h('p', { style: { color: '#D9D6F7', margin: '0 auto 6px', maxWidth: '46ch' } }, line) : null,
    result && result.xpGained ? h('div', { class: 'xp' }, `+${result.xpGained} XP`) : null,
    result && result.goalReached ? h('p', { style: { color: '#7FF0CF', fontWeight: 800, marginTop: '10px' } }, t('finish.goal')) : null,
    badges.length ? h('div', { style: { marginTop: '12px' } },
      h('p', { style: { color: '#fff', fontWeight: 800, marginBottom: '6px' } }, t('finish.newBadge')),
      h('div', { class: 'btn-row', style: { justifyContent: 'center' } },
        badges.map((id) => {
          const b = BADGES.find((x) => x.id === id);
          return h('span', { class: 'stat-pill' }, b ? b.icon : '🏅', t(`badge.${id}.n`));
        }))) : null,
    actions.length ? h('div', { class: 'btn-row', style: { justifyContent: 'center', marginTop: '16px' } }, actions) : null);
  if (result && (result.xpGained >= 20 || badges.length || result.goalReached)) setTimeout(confetti, 150);
  return el;
}
