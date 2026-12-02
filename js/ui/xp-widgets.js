/**
 * XP and quest widgets: the level line, a segmented XP bar and the weekly
 * quest list. Data comes from data/xp.js; these only draw it.
 */
import { h } from './dom.js';

/** Segmented bar (arcade style). Filled from the right in RTL like every bar here. */
export function segBar(pct, { segments = 10, label = 'התקדמות', className = '' } = {}) {
  const p = Math.max(0, Math.min(100, Math.round(pct || 0)));
  const filled = Math.round((p / 100) * segments);
  return h('div', {
    class: `seg ${className}`.trim(),
    role: 'progressbar',
    'aria-valuemin': '0',
    'aria-valuemax': '100',
    'aria-valuenow': String(p),
    'aria-label': label,
  }, Array.from({ length: segments }, (_, i) => h('span', { class: i < filled ? 'seg-on' : 'seg-off' })));
}

/** "LV 4 · סוקט", the bar and "820 / 1200 XP · עוד 380 לדרגה 5". */
export function levelSummary(xp, { compact = false } = {}) {
  const l = xp.level;
  const nextText = l.next
    ? `עוד ${l.toNext} XP לדרגה ${l.next.level}: ${l.next.name}`
    : 'הדרגה הגבוהה ביותר. כל הכבוד!';
  return h('div', { class: `lvl ${compact ? 'lvl-compact' : ''}`.trim() },
    h('div', { class: 'lvl-head' },
      h('span', { class: 'lvl-badge', dir: 'ltr' }, `LV ${l.level}`),
      h('strong', { class: 'lvl-name' }, l.name),
      h('span', { class: 'lvl-total', dir: 'ltr' }, l.next ? `${xp.total} / ${l.next.min} XP` : `${xp.total} XP`)),
    segBar(l.pct, { segments: compact ? 10 : 20, label: `התקדמות לדרגה ${l.next ? l.next.level : l.level}` }),
    compact ? null : h('p', { class: 'lvl-next' }, nextText));
}

/** Where the XP came from, one short line. */
export function xpBreakdown(xp) {
  const p = xp.parts;
  return h('p', { class: 'xp-parts' },
    `שאלות ${p.questions} · פרקים ${p.chapters} · ימי תרגול ${p.days} · משימות ${p.quests}`);
}

export function questList(quests) {
  return h('ul', { class: 'quests' }, quests.map((q) => h('li', { class: `quest ${q.done ? 'quest-done' : ''}`.trim() },
    h('div', { class: 'quest-row' },
      h('span', { class: 'quest-check', 'aria-hidden': 'true' }, q.done ? '✓' : ''),
      h('span', { class: 'quest-title' }, q.title),
      h('span', { class: 'quest-count', dir: 'auto' }, q.count),
      h('span', { class: 'quest-xp', dir: 'ltr' }, `+${q.xp} XP`)),
    segBar(q.pct, { segments: 12, label: q.title, className: 'seg-sm' }))));
}
