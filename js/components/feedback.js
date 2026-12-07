// Feedback panels for Writing and Speaking: free analysis + optional AI grading.
import { h, fmtBand, toast } from '../ui.js';
import { t, lang } from '../i18n.js';
import { aiReady } from '../ai.js';

const CRIT = {
  writing: [['ta', 'crit.ta'], ['cc', 'crit.cc'], ['lr', 'crit.lr'], ['gra', 'crit.gra']],
  speaking: [['fc', 'crit.fc'], ['lr', 'crit.lr'], ['gra', 'crit.gra'], ['pr', 'crit.pr']]
};

function meters(kind, criteria, color) {
  return h('div', { class: 'meters' }, CRIT[kind].map(([k, label]) => {
    const v = criteria[k];
    return h('div', { class: 'meter-row' },
      h('span', { class: 'label' }, t(label, { task: kind === 'writing' ? '' : '' })),
      h('span', { class: 'val' }, fmtBand(v)),
      h('div', { class: 'meter' }, h('div', { style: { width: typeof v === 'number' ? `${Math.max(5, ((v - 3) / 6) * 100)}%` : '0%', '--c': color } })));
  }));
}

export function freeFeedback(kind, analysis, color) {
  const m = analysis.metrics;
  const facts = kind === 'writing'
    ? [
      [t('fb.words'), `${m.total} / ${m.min}`], [t('fb.paragraphs'), m.paras], [t('fb.avgSentence'), `${m.avgLen} ${t('fb.wordsUnit')}`],
      [t('fb.diversity'), `${m.diversity}%`], [t('fb.linkers'), m.links.length], [t('fb.complex'), m.complex], [t('fb.academic'), m.acad.length]
    ]
    : [
      [t('fb.wpm'), m.wpm], [t('fb.longPauses'), m.longPauses], [t('fb.fillers'), m.fillers], [t('fb.avgAnswer'), `${m.avgWords} ${t('fb.wordsUnit')}`],
      [t('fb.diversity'), `${m.diversity}%`], [t('fb.complex'), m.complex], [t('fb.clarity'), m.conf === null ? t('fb.na') : `${m.conf}%`]
    ];
  return h('div', { class: 'stack' },
    h('div', { class: 'band-result' },
      h('div', { class: 'big' }, typeof analysis.band === 'number' ? `≈${fmtBand(analysis.band)}` : '–'),
      h('div', {}, h('strong', {}, t('fb.freeTitle')), h('p', {}, t('fb.freeNote')))),
    h('div', { class: 'grid grid-2' },
      h('div', { class: 'panel' }, h('h3', {}, t('fb.criteria')), meters(kind, analysis.criteria, color)),
      h('div', { class: 'panel' }, h('h3', {}, t('fb.measures')),
        h('table', { class: 'history' }, h('tbody', {}, facts.map(([k, v]) => h('tr', {}, h('td', {}, k), h('td', { class: 'b', style: { textAlign: 'right' } }, v))))))),
    analysis.tips.length ? h('div', { class: 'panel' }, h('h3', {}, t('fb.toImprove')),
      h('ul', { class: 'tips' }, analysis.tips.map((tip) => h('li', {}, tip[lang()] || tip.en)))) : null,
    kind === 'writing' && m.links.length ? h('p', { class: 'tiny' }, `${t('fb.linkersUsed')}: ${m.links.join(', ')}`) : null);
}

export function aiFeedback(kind, res, color) {
  return h('div', { class: 'stack' },
    h('div', { class: 'band-result', style: { background: color === 'var(--write)' ? '#3A2A00' : '#2B1C70' } },
      h('div', { class: 'big' }, fmtBand(res.band)),
      h('div', {}, h('strong', {}, t('fb.aiTitle')), h('p', {}, res.summary || ''))),
    res.criteria ? h('div', { class: 'panel' }, h('h3', {}, t('fb.criteria')), meters(kind, res.criteria, color)) : null,
    h('div', { class: 'grid grid-2' },
      res.strengths && res.strengths.length ? h('div', { class: 'panel' }, h('h3', {}, t('fb.strengths')), h('ul', { class: 'tips' }, res.strengths.map((s) => h('li', {}, s)))) : null,
      res.improvements && res.improvements.length ? h('div', { class: 'panel' }, h('h3', {}, t('fb.toImprove')), h('ul', { class: 'tips' }, res.improvements.map((s) => h('li', {}, s)))) : null),
    res.corrections && res.corrections.length ? h('div', { class: 'panel' }, h('h3', {}, t('fb.corrections')),
      res.corrections.map((c) => h('div', { class: 'corr' }, h('del', {}, c.original), h('ins', {}, c.better), c.why ? h('span', { class: 'tiny' }, c.why) : null))) : null,
    res.upgrade ? h('div', { class: 'panel' }, h('h3', {}, t('fb.upgrade')), h('p', { style: { whiteSpace: 'pre-wrap' } }, res.upgrade)) : null);
}

/** Button + area that runs AI grading on demand. grade() returns the AI JSON. */
export function aiBox(kind, grade, color, onResult) {
  const area = h('div', {});
  if (!aiReady()) {
    area.append(h('div', { class: 'note' }, t('fb.aiOff'), ' ', h('a', { href: '#/settings' }, t('fb.aiSetup'))));
    return area;
  }
  const btn = h('button', { class: 'btn btn-speak', onclick: async () => {
    btn.disabled = true;
    btn.textContent = t('fb.aiLoading');
    try {
      const res = await grade();
      area.innerHTML = '';
      area.append(aiFeedback(kind, res, color));
      onResult && onResult(res);
    } catch (e) {
      btn.disabled = false;
      btn.textContent = t('fb.aiRetry');
      toast(`${t('fb.aiError')}: ${e.message}`, 5000);
    }
  } }, t('fb.aiButton'));
  area.append(h('div', { class: 'btn-row' }, btn, h('span', { class: 'tiny' }, t('fb.aiCost'))));
  return area;
}
