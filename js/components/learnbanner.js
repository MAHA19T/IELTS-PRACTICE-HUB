// Link from a practice page to the lessons for the same section.
import { h, svgIcon } from '../ui.js';
import { t } from '../i18n.js';
import { loadLessons, findModule, moduleProgress } from '../lessons.js';

export async function learnBanner(moduleId, skillName) {
  try {
    const mod = findModule(await loadLessons(), moduleId);
    if (!mod) return null;
    const pr = moduleProgress(mod);
    return h('a', { class: `learn-cta m-${mod.skill}`, href: `#/learn/${mod.id}` },
      h('span', { class: 'lc-icon' }, svgIcon('lesson')),
      h('span', { class: 'lc-text' }, h('strong', {}, t('learn.banner', { skill: skillName })),
        h('span', { class: 'tiny' }, `${t('learn.bannerCta')} · ${pr.done}/${pr.total}`)),
      svgIcon('chevron', 'lc-go'));
  } catch (e) {
    return null; // lessons are optional on practice pages
  }
}
