/**
 * Modal dialogs (native <dialog>: focus trap, Esc to close, top layer).
 */
import { h } from './dom.js';
import { log } from './bus.js';
import { store } from '../state.js';
import { toUserMessage, passwordProblem, PASSWORD_HINT } from '../data/errors.js';
import { MIN_PASSWORD } from '../config.js';

/** Shown after the user opens a password-reset link from the email. */
export function openRecoveryDialog() {
  if (document.querySelector('dialog.dlg-recovery')) return;
  const pw = h('input', { type: 'password', class: 'input', dir: 'ltr', autocomplete: 'new-password', required: true, minlength: String(MIN_PASSWORD), id: 'rec-pw' });
  const pw2 = h('input', { type: 'password', class: 'input', dir: 'ltr', autocomplete: 'new-password', required: true, id: 'rec-pw2' });
  const msg = h('p', { class: 'form-msg', role: 'alert', hidden: true });
  const submit = h('button', { type: 'submit', class: 'btn btn-primary' }, 'שמירת סיסמה');
  const cancel = h('button', { type: 'button', class: 'btn btn-ghost' }, 'אחר כך');
  const form = h('form', { class: 'auth-form', method: 'dialog', novalidate: true },
    h('div', { class: 'field' }, h('label', { class: 'field-label', for: 'rec-pw' }, 'סיסמה חדשה'), pw,
      h('span', { class: 'field-hint' }, PASSWORD_HINT)),
    h('div', { class: 'field' }, h('label', { class: 'field-label', for: 'rec-pw2' }, 'שוב, לאימות'), pw2),
    msg,
    h('div', { class: 'dlg-actions' }, submit, cancel));
  const dlg = h('dialog', { class: 'dlg dlg-recovery', 'aria-labelledby': 'rec-title' },
    h('header', { class: 'dlg-head', dir: 'ltr' }, h('span', { class: 'auth-prompt' }, '$ '), 'passwd'),
    h('h2', { class: 'dlg-title', id: 'rec-title' }, 'קביעת סיסמה חדשה'),
    form);

  const fail = (text) => {
    msg.hidden = false;
    msg.dataset.kind = 'err';
    msg.textContent = text;
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const pwProblem = passwordProblem(pw.value);
    if (pwProblem) return fail(pwProblem);
    if (pw.value !== pw2.value) return fail('שתי הסיסמאות לא זהות.');
    submit.disabled = true;
    try {
      await store.backend.updatePassword(pw.value);
      store.recovery = false;
      log('ok', 'הסיסמה עודכנה');
      dlg.close();
    } catch (err) {
      fail(toUserMessage(err));
    } finally {
      submit.disabled = false;
    }
    return undefined;
  });
  cancel.addEventListener('click', () => {
    store.recovery = false;
    dlg.close();
  });
  dlg.addEventListener('close', () => dlg.remove());
  document.body.append(dlg);
  dlg.showModal();
  pw.focus();
}

/**
 * Typed confirmation for destructive actions: resolves true only if the user
 * typed `word` exactly.
 */
export function confirmTyped({ title, text, word, action }) {
  return new Promise((resolve) => {
    const input = h('input', { class: 'input', dir: 'ltr', autocomplete: 'off', spellcheck: 'false', id: 'confirm-word' });
    const go = h('button', { type: 'submit', class: 'btn btn-err', disabled: true }, action);
    const cancel = h('button', { type: 'button', class: 'btn btn-ghost' }, 'ביטול');
    const form = h('form', { class: 'auth-form', novalidate: true },
      h('p', text),
      h('div', { class: 'field' }, h('label', { class: 'field-label', for: 'confirm-word' }, 'להמשך הקלד: ', h('code', { dir: 'ltr' }, word)), input),
      h('div', { class: 'dlg-actions' }, go, cancel));
    const dlg = h('dialog', { class: 'dlg dlg-danger', 'aria-labelledby': 'confirm-title' },
      h('header', { class: 'dlg-head', dir: 'ltr' }, h('span', { class: 'lvl-err' }, '[!] '), 'confirm'),
      h('h2', { class: 'dlg-title', id: 'confirm-title' }, title),
      form);
    let result = false;
    input.addEventListener('input', () => { go.disabled = input.value.trim() !== word; });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (input.value.trim() !== word) return;
      result = true;
      dlg.close();
    });
    cancel.addEventListener('click', () => dlg.close());
    dlg.addEventListener('close', () => {
      dlg.remove();
      resolve(result);
    });
    document.body.append(dlg);
    dlg.showModal();
    input.focus();
  });
}
