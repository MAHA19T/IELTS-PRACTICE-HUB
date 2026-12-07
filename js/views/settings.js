import { h, toast, confirmDialog, download } from '../ui.js';
import { t, setLang, lang } from '../i18n.js';
import { getState, update, resetAll, exportJSON, todayKey } from '../store.js';
import { PROVIDERS, testConnection } from '../ai.js';
import { englishVoices, sayOnce, ttsSupported, sttSupported } from '../speech.js';

export function render() {
  const st = getState();
  const p = st.profile;
  const field = (label, control, help) => h('div', { class: 'field' }, h('label', {}, label, control), help ? h('span', { class: 'help' }, help) : null);
  const setP = (k, v) => update((s) => { s.profile[k] = v; });

  const bandSelect = (key, values) => h('select', { class: 'select', onchange: (e) => setP(key, parseFloat(e.target.value)) },
    values.map((v) => h('option', { value: v, selected: p[key] === v }, v.toFixed(1))));

  const providerSel = h('select', { class: 'select', onchange: (e) => { update((s) => { s.ai.provider = e.target.value; s.ai.model = ''; }); location.reload(); } },
    h('option', { value: 'none', selected: st.ai.provider === 'none' }, t('set.aiNone')),
    Object.entries(PROVIDERS).map(([k, v]) => h('option', { value: k, selected: st.ai.provider === k }, v.label)));
  const prov = PROVIDERS[st.ai.provider];
  const keyIn = h('input', { class: 'input', type: 'password', autocomplete: 'off', value: st.ai.key, placeholder: prov ? prov.keyHint : '', onchange: (e) => update((s) => { s.ai.key = e.target.value.trim(); }) });
  const modelIn = h('input', { class: 'input', type: 'text', value: st.ai.model, placeholder: prov ? prov.defaultModel : '', onchange: (e) => update((s) => { s.ai.model = e.target.value.trim(); }) });
  const testBtn = h('button', { class: 'btn btn-speak btn-sm', onclick: async () => {
    testBtn.disabled = true; testBtn.textContent = t('set.testing');
    try { await testConnection(); toast(t('set.testOk')); } catch (e) { toast(`${t('fb.aiError')}: ${e.message}`, 6000); }
    testBtn.disabled = false; testBtn.textContent = t('set.test');
  } }, t('set.test'));

  const voices = englishVoices();
  const accents = [['en-GB', 'British (UK)'], ['en-AU', 'Australian'], ['en-US', 'American (US)'], ['en-CA', 'Canadian']];

  return h('div', {},
    h('div', { class: 'page-head' }, h('h1', {}, t('set.title'))),
    h('section', { class: 'panel' },
      h('h2', {}, t('set.language')),
      h('div', { class: 'seg' },
        h('button', { 'aria-pressed': String(lang() === 'es'), onclick: () => { setLang('es'); } }, 'Español'),
        h('button', { 'aria-pressed': String(lang() === 'en'), onclick: () => { setLang('en'); } }, 'English'))),
    h('section', { class: 'panel' },
      h('h2', {}, t('set.goal')),
      h('div', { class: 'grid grid-2' },
        field(t('set.name'), h('input', { class: 'input', value: p.name, maxlength: 40, onchange: (e) => setP('name', e.target.value.trim()) })),
        field(t('set.daily'), h('select', { class: 'select', onchange: (e) => setP('dailyMinutes', +e.target.value) }, [15, 30, 45, 60, 90, 120].map((m) => h('option', { value: m, selected: p.dailyMinutes === m }, `${m} min`)))),
        field(t('set.targetOverall'), bandSelect('targetOverall', [6, 6.5, 7, 7.5, 8, 8.5])),
        field(t('set.targetSection'), bandSelect('targetSection', [5.5, 6, 6.5, 7, 7.5, 8]), t('set.targetSectionHelp')),
        field(t('set.examDate'), h('input', { class: 'input', type: 'date', value: p.examDate, onchange: (e) => setP('examDate', e.target.value) })),
        field(t('set.deadline'), h('input', { class: 'input', type: 'date', value: p.deadline, onchange: (e) => setP('deadline', e.target.value) }), t('set.deadlineHelp')))),
    h('section', { class: 'panel' },
      h('h2', {}, t('set.voice')),
      field(t('set.accent'), h('select', { class: 'select', onchange: (e) => setP('accent', e.target.value) }, accents.map(([v, l]) => h('option', { value: v, selected: p.accent === v }, l))), t('set.accentHelp')),
      h('p', { class: 'small muted' }, t('set.voiceStatus', { tts: ttsSupported() ? '✓' : '✗', stt: sttSupported() ? '✓' : '✗', n: voices.length })),
      ttsSupported() ? h('button', { class: 'btn btn-ghost btn-sm', onclick: () => sayOnce('Welcome to your IELTS practice. Let\'s reach your target band together.', { accent: p.accent }) }, t('set.tryVoice')) : null),
    h('section', { class: 'panel' },
      h('h2', {}, t('set.ai')),
      h('p', { class: 'small muted' }, t('set.aiIntro')),
      field(t('set.provider'), providerSel),
      prov ? h('div', {},
        field(t('set.key'), keyIn, h('span', {}, t('set.keyHelp'), ' ', h('a', { href: prov.url, target: '_blank', rel: 'noopener' }, t('set.getKey')))),
        field(t('set.model'), modelIn, t('set.modelHelp', { model: prov.defaultModel })),
        testBtn) : null),
    h('section', { class: 'panel' },
      h('h2', {}, t('data.title')),
      h('p', { class: 'small muted' }, t('data.sub')),
      h('div', { class: 'btn-row' },
        h('button', { class: 'btn btn-ghost', onclick: () => download(`ielts-progress-${todayKey()}.json`, exportJSON()) }, t('data.export')),
        h('a', { class: 'btn btn-ghost', href: '#/progress' }, t('data.importHere')),
        h('button', { class: 'btn btn-bad', onclick: async () => {
          const ok = await confirmDialog({ title: t('data.resetTitle'), body: t('data.resetBody'), ok: t('data.reset'), cancel: t('common.cancel'), danger: true });
          if (ok) { resetAll(); location.hash = '#/onboarding'; }
        } }, t('data.reset')))),
    h('section', { class: 'panel' },
      h('h2', {}, t('set.about')),
      h('p', { class: 'small' }, t('set.aboutBody')),
      h('p', { class: 'small' }, h('a', { href: 'https://github.com/MAHA19T/ielts-practice-hub', target: '_blank', rel: 'noopener' }, 'github.com/MAHA19T/ielts-practice-hub')),
      h('p', { class: 'tiny' }, t('set.disclaimer'))));
}
