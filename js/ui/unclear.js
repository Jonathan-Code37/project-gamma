/**
 * "לא הבנתי": a small button under a question or an explanation. It opens an
 * optional short note and sends a report to the admin (public.unclear_reports),
 * who lists them in the admin panel and improves the explanation.
 *
 * One component for both apps (Gamma's question cards, the dapar trainer); each
 * app's CSS dresses it. Hidden while the server has no reports table yet
 * (store.reports.ready), so nothing breaks before schema.sql is re-run.
 *
 *   unclearButton('net-03.q02')            a Gamma question
 *   unclearButton('dapar-01.lesson-types') a part of a dapar lesson
 */
import { h, uniqueId } from './dom.js';
import { log } from './bus.js';
import { store, reportUnclear, reportFor, subscribe } from '../state.js';
import { toUserMessage } from '../data/errors.js';

const MAX_NOTE = 500;

export function unclearButton(ref) {
  const formId = uniqueId('unc');
  const noteId = uniqueId('unc');
  const btn = h('button', {
    type: 'button', class: 'btn btn-ghost btn-sm unclear-btn', 'aria-expanded': 'false', 'aria-controls': formId,
  });
  const state = h('span', { class: 'unclear-state', role: 'status' });
  const note = h('textarea', {
    id: noteId, class: 'input unclear-note', rows: '3', maxlength: String(MAX_NOTE),
    placeholder: 'למשל: לא הבנתי למה התשובה שבחרתי לא נכונה',
  });
  const msg = h('p', { class: 'form-msg', role: 'alert', hidden: true });
  const send = h('button', { type: 'submit', class: 'btn btn-primary btn-sm' }, 'שליחה');
  const cancel = h('button', { type: 'button', class: 'btn btn-ghost btn-sm' }, 'ביטול');
  const form = h('form', { id: formId, class: 'unclear-form', hidden: true, novalidate: true },
    h('label', { class: 'field-label', for: noteId }, 'מה לא ברור? (לא חובה)'),
    note,
    h('p', { class: 'unclear-hint' }, 'הדיווח נשלח למנהל האתר עם שם המשתמש שלך, כדי שישפר את ההסבר.'),
    msg,
    h('div', { class: 'unclear-actions' }, send, cancel));
  const el = h('div', { class: 'unclear', dataset: { ref } },
    h('div', { class: 'unclear-row' }, btn, state), form);

  function draw() {
    el.hidden = !store.reports.ready;
    const r = reportFor(ref);
    const open = Boolean(r && !r.resolved_at);
    btn.textContent = open ? 'עדכון הדיווח' : 'לא הבנתי';
    state.textContent = open ? '✓ נשלח למנהל' : (r ? '✓ טופל' : '');
    state.dataset.kind = open ? 'sent' : (r ? 'done' : '');
  }

  function close() {
    form.hidden = true;
    btn.setAttribute('aria-expanded', 'false');
    msg.hidden = true;
  }

  btn.addEventListener('click', () => {
    if (!form.hidden) {
      close();
      return;
    }
    const r = reportFor(ref);
    note.value = r && !r.resolved_at ? r.note : '';
    form.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
    note.focus();
  });
  cancel.addEventListener('click', () => {
    close();
    btn.focus();
  });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    send.disabled = true;
    msg.hidden = true;
    try {
      await reportUnclear(ref, note.value);
      log('save', `${ref} · נשלח "לא הבנתי"`);
      close();
      btn.focus();
    } catch (err) {
      msg.hidden = false;
      msg.dataset.kind = 'err';
      msg.textContent = toUserMessage(err);
    } finally {
      send.disabled = false;
    }
  });

  // Follows the store while on the page; lets go once the element left the page.
  let seen = false;
  const off = subscribe((type) => {
    if (!el.isConnected) {
      if (seen) off();
      return;
    }
    seen = true;
    if (['reports', 'data', 'auth'].includes(type)) draw();
  });

  draw();
  return el;
}
