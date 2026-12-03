/**
 * Phone mode. On a touch-first device (primary pointer is coarse: phones and
 * tablets, not a laptop that merely has a touch screen) the site shows only
 * the questions you can do there: multiple choice and theory. Code exercises
 * wait for the computer; nothing runs code in the browser.
 *
 * Two per-device settings, kept in localStorage (not in the account: the same
 * person wants different things on the phone and on the PC):
 *   showCode  the escape hatch "הצג גם תרגילי קוד" (wrong detection, or to read
 *             code solutions on the phone)
 *   force     'on' | 'off' | null (auto). Only the console command `phone`
 *             sets it: handy for testing on a computer.
 */
import { h } from './dom.js';
import { store } from '../state.js';
import { questionStatus } from '../data/stats.js';
import { getChapter, trackChapters } from '../content/catalog-index.js';

const KEY = 'gamma.phone';
const mq = typeof window.matchMedia === 'function' ? window.matchMedia('(pointer: coarse)') : null;
const listeners = new Set();

function read() {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) || '{}');
    return { showCode: p?.showCode === true, force: ['on', 'off'].includes(p?.force) ? p.force : null };
  } catch {
    return { showCode: false, force: null };
  }
}

let prefs = read();

function write() {
  try {
    localStorage.setItem(KEY, JSON.stringify(prefs));
  } catch {
    // storage blocked: the setting still holds until the page reloads
  }
}

function fire() {
  for (const fn of [...listeners]) {
    try {
      fn();
    } catch (e) {
      console.error('[phone listener]', e);
    }
  }
}

mq?.addEventListener?.('change', fire);
// Another tab changed the setting.
window.addEventListener('storage', (e) => {
  if (e.key !== KEY) return;
  prefs = read();
  fire();
});

export const isTouchDevice = () => Boolean(mq?.matches);

/** Phone mode is on (detected, or forced with the console). */
export function phoneActive() {
  if (prefs.force) return prefs.force === 'on';
  return isTouchDevice();
}

export const showsCode = () => prefs.showCode;
export const forcedMode = () => prefs.force;

/** True when code exercises are hidden right now. */
export const hidesCode = () => phoneActive() && !prefs.showCode;

export const isCode = (q) => q.type === 'code';

/** The questions to show in a list: everything, or everything but code. */
export function visibleQuestions(list) {
  return hidesCode() ? list.filter((q) => !isCode(q)) : list;
}

export function setShowCode(on) {
  prefs = { ...prefs, showCode: Boolean(on) };
  write();
  fire();
}

/** 'on' | 'off' | 'auto' */
export function setForce(mode) {
  prefs = { ...prefs, force: mode === 'on' || mode === 'off' ? mode : null };
  write();
  fire();
}

export function onPhoneChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** Code exercises not solved yet, in one chapter or (no id) everywhere. */
export function codeWaiting(chapterId = null) {
  if (!store.content) return 0;
  const parsed = chapterId ? [store.content.get(chapterId)].filter(Boolean) : [...store.content.values()];
  let n = 0;
  for (const p of parsed) {
    for (const q of p.questions) {
      if (isCode(q) && questionStatus(store.questions.get(q.id)) !== 'solved') n += 1;
    }
  }
  return n;
}

/** Questions you can still do on the phone in this chapter (not solved, not code). */
function phoneOpen(chapterId) {
  const p = store.content?.get(chapterId);
  if (!p) return null;
  return p.questions.filter((q) => !isCode(q) && questionStatus(store.questions.get(q.id)) !== 'solved').length;
}

/**
 * "Continue" in phone mode: if the chapter you'd continue has nothing left
 * that a phone can do, go to the next chapter of the same track that has.
 */
export function phoneTarget(target) {
  if (!target || !hidesCode() || !store.content) return target;
  if (phoneOpen(target.id) !== 0) return target;
  const order = trackChapters(target.track);
  const at = order.findIndex((c) => c.id === target.id);
  const rest = [...order.slice(at + 1), ...order.slice(0, at)];
  const next = rest.find((c) => (phoneOpen(c.id) || 0) > 0);
  return next ? getChapter(next.id) : target;
}

/** "3 תרגילי קוד" / "תרגיל קוד אחד" */
export function codeCountText(n) {
  return n === 1 ? 'תרגיל קוד אחד' : `${n} תרגילי קוד`;
}

/** The explanation dialog behind every phone-mode indicator. */
export function openPhoneInfo() {
  if (document.querySelector('dialog.dlg-phone')) return;
  const waiting = codeWaiting();
  const check = h('input', { type: 'checkbox', class: 'phone-check', id: 'phone-show-code' });
  check.checked = showsCode();
  check.addEventListener('change', () => setShowCode(check.checked));
  const done = h('button', { type: 'button', class: 'btn btn-primary' }, 'הבנתי');
  const forced = forcedMode();
  const dlg = h('dialog', { class: 'dlg dlg-phone', 'aria-labelledby': 'phone-title' },
    h('header', { class: 'dlg-head phone-dlg-head', dir: 'ltr' },
      h('span', { class: 'phone-tag' }, 'PHONE MODE'),
      h('span', { class: 'phone-dlg-state' }, forced ? `forced ${forced}` : (isTouchDevice() ? 'touch device detected' : 'off'))),
    h('h2', { class: 'dlg-title', id: 'phone-title' }, '📱 מצב טלפון'),
    h('p', forced === 'on'
      ? 'מצב טלפון הופעל ידנית מהטרמינל (phone auto מחזיר לזיהוי אוטומטי). האתר מציג רק את מה שנוח לעשות בטלפון: שאלות אמריקאיות ושאלות תיאורטיות.'
      : 'זיהיתי מסך מגע, אז האתר מציג כאן רק את מה שנוח לעשות בטלפון: שאלות אמריקאיות ושאלות תיאורטיות.'),
    h('p', 'תרגילי קוד צריכים מקלדת ו-Python, אז הם מחכים למחשב. שום דבר לא נמחק: ההתקדמות, ה-XP והרצף משותפים לטלפון ולמחשב.'),
    h('p', { class: 'phone-dlg-count' },
      h('span', { class: 'phone-pc', dir: 'ltr', 'aria-hidden': 'true' }, 'PC'),
      waiting ? `${codeCountText(waiting)} מחכים לך במחשב.` : 'אין תרגילי קוד פתוחים. הכל נפתר.'),
    h('label', { class: 'phone-escape', for: 'phone-show-code' }, check,
      h('span', 'הצג גם תרגילי קוד במכשיר הזה'),
      h('span', { class: 'field-hint' }, 'למשל כדי לקרוא פתרון, או אם זה בעצם מחשב עם מסך מגע')),
    h('div', { class: 'dlg-actions' }, done));
  done.addEventListener('click', () => dlg.close());
  dlg.addEventListener('close', () => dlg.remove());
  document.body.append(dlg);
  dlg.showModal();
  done.focus();
}

/** The chapter / review line: "PC  💻 3 תרגילי קוד מחכים במחשב  ⓘ". Null when not hiding. */
export function codeWaitingLine(count, { allSolvedText = null } = {}) {
  if (!hidesCode()) return null;
  if (!count && !allSolvedText) return null;
  const btn = h('button', { type: 'button', class: 'phone-line', 'aria-haspopup': 'dialog' },
    h('span', { class: 'phone-pc', dir: 'ltr', 'aria-hidden': 'true' }, 'PC'),
    h('span', { class: 'phone-line-text' }, count ? `💻 ${codeCountText(count)} ${count === 1 ? 'מחכה' : 'מחכים'} במחשב` : allSolvedText),
    h('span', { class: 'phone-i', 'aria-hidden': 'true' }, 'i'));
  btn.addEventListener('click', openPhoneInfo);
  return btn;
}

