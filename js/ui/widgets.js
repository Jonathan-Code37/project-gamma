/**
 * Small shared widgets: progress bars, status tags, heatmap, panels, empty states.
 */
import { h, s } from './dom.js';
import { addDays, startOfWeek, todayKey, formatDayShort, weekday } from '../util/dates.js';
import { TAGS } from '../content/catalog-index.js';

export function progressBar(pct, { label = 'התקדמות', size = 'md' } = {}) {
  const p = Math.max(0, Math.min(100, Math.round(pct || 0)));
  return h('div', {
    class: `bar bar-${size}`,
    role: 'progressbar',
    'aria-valuemin': '0',
    'aria-valuemax': '100',
    'aria-valuenow': String(p),
    'aria-label': label,
    style: { '--p': `${p}%` },
  }, h('span', { class: 'bar-fill' }));
}

/** Text bar for logs: ████████░░░░ */
export function asciiBar(pct, width = 16) {
  const n = Math.max(0, Math.min(width, Math.round((pct / 100) * width)));
  return `${'█'.repeat(n)}${'░'.repeat(width - n)}`;
}

const STATUS = {
  completed: { code: 'DONE', label: 'הושלם' },
  in_progress: { code: 'WIP', label: 'בתהליך' },
  not_started: { code: '----', label: 'לא התחיל' },
};

export function statusTag(status) {
  const s = STATUS[status] || STATUS.not_started;
  return h('span', { class: `tag tag-${status}`, title: s.label, 'aria-label': s.label, dir: 'ltr' }, `[${s.code.padStart(4, ' ')}]`);
}

export function chapterTag(ch) {
  return ch.tag ? h('span', { class: `chip chip-${ch.tag}` }, TAGS[ch.tag]) : null;
}

export function panel({ title, icon, actions, className = '' }, ...children) {
  return h('section', { class: `panel ${className}`.trim() },
    title ? h('header', { class: 'panel-head' },
      icon ? h('span', { class: 'panel-icon', 'aria-hidden': 'true' }, icon) : null,
      h('h2', { class: 'panel-title' }, title),
      actions ? h('div', { class: 'panel-actions' }, actions) : null) : null,
    children);
}

export function emptyState(command, text) {
  return h('div', { class: 'empty' },
    h('div', { class: 'empty-cmd', dir: 'ltr' }, h('span', { class: 'empty-prompt' }, '$ '), command),
    h('p', { class: 'empty-text' }, text));
}

export function errorState(text, retry) {
  return h('div', { class: 'empty empty-error', role: 'alert' },
    h('div', { class: 'empty-cmd', dir: 'ltr' }, h('span', { class: 'empty-prompt lvl-err' }, '[ERR] '), 'something went wrong'),
    h('p', { class: 'empty-text' }, text),
    retry ? h('button', { type: 'button', class: 'btn btn-ghost', onClick: retry }, 'נסה שוב') : null);
}

export function loadingState(text = 'טוען…') {
  return h('div', { class: 'loading', role: 'status' },
    h('span', { class: 'loading-spin', 'aria-hidden': 'true' }), h('span', text));
}

function level(n) {
  if (n <= 0) return 0;
  if (n <= 2) return 1;
  if (n <= 5) return 2;
  if (n <= 9) return 3;
  return 4;
}

/**
 * GitHub-style activity grid, Israeli weeks (Sunday first). In the RTL page the
 * oldest week sits on the right and today on the left, like reading Hebrew.
 */
export function heatmap(days, { weeks = 12, today = todayKey() } = {}) {
  const counts = new Map(days.map((d) => [d.day, d.correct + d.wrong + d.chapters_completed]));
  const first = addDays(startOfWeek(today), -7 * (weeks - 1));
  const cells = [];
  for (let i = 0; i < weeks * 7; i++) {
    const key = addDays(first, i);
    if (key > today) {
      cells.push(h('span', { class: 'hm-cell hm-future', 'aria-hidden': 'true' }));
      continue;
    }
    const n = counts.get(key) || 0;
    cells.push(h('span', {
      class: `hm-cell hm-l${level(n)}${key === today ? ' hm-today' : ''}`,
      title: `${formatDayShort(key)} · ${n ? `${n} פעולות` : 'אין פעילות'}`,
    }));
  }
  const dayNames = ['א׳', '', 'ג׳', '', 'ה׳', '', 'ש׳'];
  return h('div', { class: 'hm', role: 'img', 'aria-label': `מפת פעילות של ${weeks} השבועות האחרונים` },
    h('div', { class: 'hm-days', 'aria-hidden': 'true' }, dayNames.map((d) => h('span', d))),
    h('div', { class: 'hm-grid', style: { '--weeks': weeks } }, cells),
    h('div', { class: 'hm-legend', 'aria-hidden': 'true' },
      h('span', 'פחות'),
      [0, 1, 2, 3, 4].map((l) => h('span', { class: `hm-cell hm-l${l}` })),
      h('span', 'יותר')));
}

/** "[⎇ main]" with a drawn branch icon (the ⎇ glyph is missing from common fonts). */
export function branchTag() {
  const icon = s('svg', { class: 'branch-icon', viewBox: '0 0 16 16', width: '11', height: '11', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.6', 'stroke-linecap': 'round', 'aria-hidden': 'true' },
    s('circle', { cx: '4', cy: '3', r: '1.6' }),
    s('circle', { cx: '4', cy: '13', r: '1.6' }),
    s('circle', { cx: '12', cy: '5', r: '1.6' }),
    s('path', { d: 'M4 4.6v6.8M12 6.6c0 3.4-8 2.4-8 4.8' }));
  return h('span', { class: 'path-branch', dir: 'ltr' }, '[', icon, 'main]');
}

export function weekdayName(key) {
  return ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'][weekday(key)];
}
