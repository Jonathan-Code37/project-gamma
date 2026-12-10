/**
 * Pieces shared by the dapar screens: word pairs, answer buttons, the solution
 * (connecting sentence + why for every option), page headers, loading/error
 * sheets, and the progress strip.
 */
import { h } from '../ui/dom.js';
import { unclearButton } from '../ui/unclear.js';
import { toUserMessage } from '../data/errors.js';

export const LETTERS = ['א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח'];
export const LEVEL_TEXT = { 1: 'קלה', 2: 'בינונית', 3: 'קשה' };

/** "מספריים : גזירה" as two words around a colon. */
export function pairEl([a, b], className = 'dp-pair') {
  return h('span', { class: className },
    h('span', { class: 'dp-w' }, a),
    h('span', { class: 'dp-colon', 'aria-hidden': 'true' }, ':'),
    h('span', { class: 'dp-w' }, b));
}

/** The bold pair at the top of a question, under the instruction. */
export function stemEl(q, instruction) {
  return [
    instruction ? h('p', { class: 'dp-q-instruction' }, instruction) : null,
    h('p', { class: 'dp-stem' }, pairEl(q.pair)),
  ];
}

/** An answer button: letter + pair. `orig` = the option's index in the content file. */
export function optionButton(q, orig, shownIndex) {
  return h('button', { type: 'button', class: 'dp-opt', dataset: { orig: String(orig) } },
    h('span', { class: 'dp-opt-letter', 'aria-hidden': 'true' }, LETTERS[shownIndex]),
    pairEl(q.options[orig]));
}

/**
 * The connecting sentence and why each option is right or wrong. `order` = the
 * content-file indexes in the order they were shown (letters follow it).
 */
export function solutionEl(q, order = q.options.map((_, i) => i), { picked = null } = {}) {
  return h('div', { class: 'dp-solution' },
    h('p', { class: 'dp-bridge' }, h('span', { class: 'dp-bridge-k' }, 'המשפט המקשר: '), q.bridge),
    h('ol', { class: 'dp-why' }, order.map((orig, shown) => h('li', {
      class: 'dp-why-item',
      dataset: { right: String(orig === q.answer), picked: String(orig === picked) },
    },
    h('span', { class: 'dp-opt-letter', 'aria-hidden': 'true' }, LETTERS[shown]),
    h('span', { class: 'dp-why-text' },
      pairEl(q.options[orig], 'dp-pair dp-pair-sm'),
      h('span', { class: 'dp-why-mark' }, orig === q.answer ? ' ✓ ' : ' · '),
      q.why[orig])))));
}

/** Breadcrumb line: [href, text] pairs, the last one is the current page. */
export function crumbs(...items) {
  return h('nav', { class: 'dp-crumbs', 'aria-label': 'מיקום' },
    items.map(([href, text], i) => (i === items.length - 1
      ? h('span', { 'aria-current': 'page' }, text)
      : [h('a', { href }, text), h('span', { class: 'dp-crumb-sep', 'aria-hidden': 'true' }, '/')])));
}

export function pageHead(kicker, title, lead) {
  return h('header', { class: 'dp-head' },
    h('p', { class: 'dp-kicker' }, kicker),
    h('h1', { class: 'dp-title' }, title),
    lead ? h('p', { class: 'dp-lead' }, lead) : null);
}

export function loadingSheet() {
  return h('section', { class: 'dp-sheet dp-loading', role: 'status' }, 'טוען…');
}

export function errorSheet(error, retry) {
  return h('section', { class: 'dp-sheet dp-error', role: 'alert' },
    h('p', { class: 'dp-kicker' }, 'תקלה'),
    h('p', { class: 'dp-lead' }, toUserMessage(error)),
    h('div', { class: 'dp-actions' },
      retry ? h('button', { type: 'button', class: 'btn btn-primary', onClick: retry }, 'נסה שוב') : null,
      h('a', { class: 'btn', href: '#/dapar' }, 'חזרה לחלקים')));
}

/**
 * Shown when answers can't be saved (schema.sql not re-run yet, or the load
 * failed). Practice still works; nothing is kept.
 */
export function saveNotice(dapar) {
  if (dapar.ready) return null;
  return h('p', { class: 'dp-notice', role: 'status' },
    dapar.error
      ? `ההתקדמות לא נטענה (${toUserMessage(dapar.error)}). אפשר לתרגל, אבל ייתכן שהתשובות לא יישמרו.`
      : 'שמירת התשובות בחלק הזה עוד לא הופעלה בשרת. אפשר לתרגל, אבל התשובות לא יישמרו.');
}

/**
 * 15 squares: done = ink, current = red, the rest empty. onPick(i) makes them
 * buttons (learn mode); without it they are just a picture (simulation).
 */
export function progressStrip(count, { current, isDone, onPick, doneText = ', נפתרה' }) {
  return h('ol', { class: 'dp-progress', 'aria-label': 'השאלות' },
    Array.from({ length: count }, (_, i) => {
      const state = i === current ? 'current' : (isDone(i) ? 'done' : 'empty');
      const text = `שאלה ${i + 1}${isDone(i) ? doneText : ''}`;
      return h('li', { class: 'dp-seg-li' }, onPick
        ? h('button', {
          type: 'button', class: 'dp-seg', dataset: { state }, 'aria-label': text,
          'aria-current': i === current ? 'step' : null, onClick: () => onPick(i),
        })
        : h('span', { class: 'dp-seg', dataset: { state }, title: text }));
    }));
}

export { unclearButton };
