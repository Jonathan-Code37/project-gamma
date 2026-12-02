/**
 * The terminal footer: a command line (with history) plus a log drawer.
 * Every module logs through ui/bus.js; this file only displays.
 */
import { h, clear } from './dom.js';
import { formatTime } from '../util/dates.js';

const LEVELS = { ok: 'OK', err: 'ERR', warn: 'WARN', info: 'INFO', save: 'SAVE', cmd: '>', xp: 'XP' };
const MAX_LINES = 120;
const ANNOUNCE = new Set(['ok', 'err', 'save', 'warn', 'xp']);

export function createConsole({ onCommand }) {
  const lines = h('ol', { class: 'console-lines' });
  const closeBtn = h('button', { type: 'button', class: 'console-close', 'aria-label': 'סגירת היומן' }, '×');
  const drawer = h('section', { class: 'console-drawer', id: 'console-drawer', hidden: true, 'aria-label': 'יומן פעולות' },
    h('div', { class: 'console-drawer-head' },
      h('span', { class: 'console-drawer-title' }, 'gamma.log'),
      h('span', { class: 'console-drawer-hint' }, 'help · clear · Esc'),
      closeBtn),
    lines);
  const lastBtn = h('button', {
    type: 'button', class: 'console-last', 'aria-expanded': 'false', 'aria-controls': 'console-drawer',
    title: 'הצגת היומן',
  });
  const live = h('div', { class: 'sr-only', 'aria-live': 'polite' });
  const prompt = h('label', { class: 'console-prompt', for: 'console-input' }, 'guest@gamma:~$');
  const input = h('input', {
    id: 'console-input', class: 'console-input', type: 'text', dir: 'ltr',
    autocomplete: 'off', spellcheck: 'false', autocapitalize: 'off', enterkeyhint: 'go',
    placeholder: 'help   (/ לפוקוס)', 'aria-label': 'שורת פקודה',
  });
  const form = h('form', { class: 'console-form' }, prompt, input);
  const el = h('footer', { class: 'console', dir: 'ltr' },
    drawer,
    h('div', { class: 'console-bar' }, form, lastBtn),
    live);

  const history = [];
  let histPos = 0;

  function setOpen(open) {
    drawer.hidden = !open;
    lastBtn.setAttribute('aria-expanded', String(open));
    el.classList.toggle('is-open', open);
    if (open) lines.scrollTop = lines.scrollHeight;
  }

  function log(level, msg) {
    const lvl = LEVELS[level] ? level : 'info';
    const time = formatTime();
    lines.append(h('li', { class: `cl lvl-${lvl}` },
      h('time', time),
      h('span', { class: 'cl-lvl' }, LEVELS[lvl]),
      h('span', { class: 'cl-msg', dir: 'auto' }, msg)));
    while (lines.children.length > MAX_LINES) lines.firstElementChild.remove();
    clear(lastBtn).append(
      h('span', { class: `cl-lvl lvl-${lvl}` }, LEVELS[lvl]),
      h('span', { class: 'cl-msg', dir: 'auto' }, msg));
    lastBtn.dataset.level = lvl;
    if (ANNOUNCE.has(lvl)) live.textContent = msg;
    if (!drawer.hidden) lines.scrollTop = lines.scrollHeight;
  }

  closeBtn.addEventListener('click', () => setOpen(false));
  lastBtn.addEventListener('click', () => setOpen(drawer.hidden));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const raw = input.value.trim();
    input.value = '';
    if (!raw) return;
    history.push(raw);
    if (history.length > 50) history.shift();
    histPos = history.length;
    log('cmd', raw);
    try {
      const result = await onCommand(raw);
      if (result?.open) setOpen(true);
    } catch (err) {
      console.error('[command]', err);
      log('err', err?.userMessage || 'הפקודה נכשלה');
    }
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' && history.length) {
      histPos = Math.max(0, histPos - 1);
      input.value = history[histPos] || '';
      e.preventDefault();
    } else if (e.key === 'ArrowDown' && history.length) {
      histPos = Math.min(history.length, histPos + 1);
      input.value = history[histPos] || '';
      e.preventDefault();
    } else if (e.key === 'Escape') {
      setOpen(false);
      input.blur();
    }
  });

  // "/" focuses the command line from anywhere (except while typing).
  document.addEventListener('keydown', (e) => {
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target;
    if (t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    e.preventDefault();
    input.focus();
  });

  window.addEventListener('gamma:log', (e) => log(e.detail.level, e.detail.msg));

  return {
    el,
    log,
    setOpen,
    clearLines: () => clear(lines),
    setPrompt(user, path) {
      prompt.textContent = `${user || 'guest'}@gamma:${path}$`;
    },
    focus: () => input.focus(),
  };
}
