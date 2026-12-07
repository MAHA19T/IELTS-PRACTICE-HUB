import { h, svgIcon, fmtBand } from '../ui.js';
import { t } from '../i18n.js';
import { recentBands, getState } from '../store.js';

export function render() {
  const b = recentBands();
  const st = getState();
  const tile = (cls, href, icon, title, desc, band) => h('a', { class: `tile ${cls}`, href },
    h('span', { class: 'tile-icon' }, svgIcon(icon)),
    band !== undefined ? h('span', { class: 'tile-band' }, fmtBand(band)) : null,
    h('h3', {}, title), h('p', {}, desc));
  return h('div', {},
    h('div', { class: 'page-head' }, h('h1', {}, t('practice.title')), h('p', {}, t('practice.sub'))),
    h('div', { class: 'grid grid-2' },
      tile('listen', '#/listening', 'listening', 'Listening', t('practice.l'), b.listening),
      tile('read', '#/reading', 'reading', 'Reading', t('practice.r'), b.reading),
      tile('write', '#/writing', 'writing', 'Writing', t('practice.w'), b.writing),
      tile('speak', '#/speaking', 'speaking', 'Speaking', t('practice.s'), b.speaking)),
    h('div', { class: 'grid grid-3', style: { marginTop: '14px' } },
      tile('', '#/vocab', 'vocab', t('vocab.title'), t('practice.v')),
      tile('', '#/mock', 'mock', t('mock.title'), t('practice.m')),
      tile('', '#/diagnostic', 'diagnostic', t('diag.title'), st.diagnosticDone ? t('practice.dAgain') : t('practice.d'))));
}
