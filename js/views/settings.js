/**
 * Settings: profile (username, display name, plan start), account, danger zone.
 */
import { h, uniqueId } from '../ui/dom.js';
import { panel } from '../ui/widgets.js';
import { log } from '../ui/bus.js';
import { confirmTyped } from '../ui/dialogs.js';
import { store, updateProfile, resetProgress, signOut } from '../state.js';
import { toUserMessage } from '../data/errors.js';
import { isDayKey, formatDayLong } from '../util/dates.js';
import { TRACKS } from '../content/catalog-index.js';
import { APP_VERSION } from '../config.js';

const USERNAME_RE = /^[a-z0-9_]{3,20}$/;

function row(label, input, hint) {
  const id = uniqueId('s');
  input.id = id;
  return h('div', { class: 'field' },
    h('label', { class: 'field-label', for: id }, label),
    input,
    hint ? h('span', { class: 'field-hint' }, hint) : null);
}

export function render() {
  const p = store.profile || {};
  const username = h('input', { class: 'input', dir: 'ltr', value: p.username || '', autocomplete: 'username', spellcheck: 'false', required: true });
  const display = h('input', { class: 'input', value: p.display_name || '', maxlength: '40', required: true });
  const planStart = h('input', { class: 'input', type: 'date', dir: 'ltr', value: p.plan_start || '', required: true });
  const msg = h('p', { class: 'form-msg', role: 'alert', hidden: true });
  const save = h('button', { type: 'submit', class: 'btn btn-primary' }, 'שמירה');

  const form = h('form', { class: 'settings-form', novalidate: true },
    row('שם משתמש', username, 'מופיע בשורת הפקודה: a-z, ספרות ו-_, ‏3–20 תווים'),
    row('שם תצוגה', display, 'בברכה בדאשבורד (אפשר בעברית)'),
    row('תחילת התוכנית', planStart, 'ממנה מחושב "קצב התוכנית" בדאשבורד'),
    msg,
    h('div', { class: 'form-actions' }, save));

  const show = (kind, text) => {
    msg.hidden = false;
    msg.dataset.kind = kind;
    msg.textContent = text;
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const u = username.value.trim().toLowerCase();
    const d = display.value.trim();
    if (!USERNAME_RE.test(u)) return show('err', 'שם משתמש: 3–20 תווים, אותיות באנגלית קטנות, ספרות או _.');
    if (!d) return show('err', 'צריך שם תצוגה.');
    if (!isDayKey(planStart.value)) return show('err', 'תאריך לא תקין.');
    save.disabled = true;
    try {
      await updateProfile({ username: u, display_name: d, plan_start: planStart.value });
      show('ok', `נשמר. התוכנית מתחילה ב-${formatDayLong(planStart.value)}.`);
      log('save', 'הפרופיל נשמר');
    } catch (err) {
      show('err', toUserMessage(err));
      log('err', toUserMessage(err));
    } finally {
      save.disabled = false;
    }
    return undefined;
  });

  const resetBtn = h('button', { type: 'button', class: 'btn btn-err' }, 'איפוס כל ההתקדמות');
  resetBtn.addEventListener('click', async () => {
    const ok = await confirmTyped({
      title: 'לאפס את כל ההתקדמות?',
      text: `כל השאלות שנפתרו, הסימונים, הטעויות, סטטוס הפרקים והרצף בקורס גמא יימחקו. אי אפשר לבטל את זה.${
        store.courses?.includes('dapar') ? ' ההתקדמות באימון הדפ"ר לא נמחקת.' : ''}`,
      word: 'reset',
      action: 'מחק הכל',
    });
    if (!ok) return;
    try {
      await resetProgress();
      log('warn', 'כל ההתקדמות אופסה');
    } catch (err) {
      log('err', toUserMessage(err));
    }
  });

  const logout = h('button', { type: 'button', class: 'btn btn-ghost' }, 'התנתקות');
  logout.addEventListener('click', async () => {
    await signOut();
    log('ok', 'התנתקת');
    location.hash = '#/';
  });

  const local = store.backend.kind === 'local';
  const el = h('div', { class: 'settings' },
    h('header', { class: 'page-head' },
      h('div', null,
        h('h1', { class: 'page-title' }, h('span', { class: 'page-prompt', dir: 'ltr', 'aria-hidden': 'true' }, '>'), 'הגדרות'))),
    h('div', { class: 'settings-grid' },
      panel({ title: 'פרופיל', icon: '@' }, form),
      h('div', { class: 'settings-side' },
        panel({ title: 'חשבון', icon: '#' },
          h('dl', { class: 'kv' },
            h('div', h('dt', 'מצב'), h('dd', local ? 'הדגמה מקומית (נשמר רק בדפדפן הזה)' : 'Supabase')),
            store.session?.email ? h('div', h('dt', 'אימייל'), h('dd', { dir: 'ltr' }, store.session.email)) : null,
            h('div', h('dt', 'גרסה'), h('dd', { dir: 'ltr' }, `v${APP_VERSION}`))),
          h('div', { class: 'form-actions' }, logout)),
        panel({ title: 'התוכנית', icon: '⏱' },
          h('ul', { class: 'plain-list' },
            Object.values(TRACKS).map((t) => h('li', `${t.title}: ${t.hoursPerWeek} ${t.hoursPerWeek === 1 ? 'שעה' : 'שעות'} בשבוע`)),
            h('li', 'סה״כ כ-32 שבועות ברשתות (כולל פרק 0 של Python) ו-30 באסמבלי'))),
        panel({ title: 'אזור מסוכן', icon: '!', className: 'panel-danger' },
          h('p', { class: 'fineprint' }, 'מוחק את כל ההתקדמות שלך. החשבון נשאר.'),
          resetBtn))));

  return { el, title: 'הגדרות', path: '~/gamma/settings' };
}
