/**
 * Admin panel (#/admin): who is in the site, when they were last active, and
 * who may enter. Shown only when the server says this account is an admin
 * (public.am_i_admin), and every call here is checked again on the server
 * (private.require_admin), so this file is only the face of it.
 *
 * Status per email: allowed + account = active, allowed only = invited,
 * account only = removed (sees nothing, cannot save; restoring brings it all back).
 *
 * Courses per email (js/apps.js): a checkbox for each, at least one. Unticking a
 * course hides it at the user's next page load; their progress in it stays.
 *
 * "לא הבנתי" reports (public.unclear_reports): what users marked as unclear, with
 * their note. "העתק הכל" copies them as text without names or emails, to paste to
 * whoever fixes the explanations; "טופל" takes one off the open list.
 */
import { h, mount, uniqueId } from '../ui/dom.js';
import { panel, loadingState, errorState } from '../ui/widgets.js';
import { log } from '../ui/bus.js';
import { confirmTyped } from '../ui/dialogs.js';
import { store, setMyCourses, refreshReports } from '../state.js';
import { toUserMessage } from '../data/errors.js';
import { formatStamp } from '../util/dates.js';
import { APPS, APP_IDS, cleanCourses } from '../apps.js';

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
// Test accounts (example.com is reserved, no real person has it): marked TEST,
// listed last, left out of the counters.
const isTest = (u) => /@example\.(com|org|net)$/.test(u.email);
const ONLINE_MIN = 15;

const STATUS = {
  active: { code: 'ACTIVE', label: 'פעיל', order: 0 },
  invited: { code: 'INVITED', label: 'הוזמן, עוד לא נרשם', order: 1 },
  removed: { code: 'BANNED', label: 'מורחק', order: 2 },
};

const LOG_TEXT = {
  add: ['ok', 'ADD', 'הוזמן'],
  remove: ['err', 'BAN', 'הורחק'],
  restore: ['save', 'RST', 'הוחזר'],
  courses: ['info', 'CRS', 'קורסים'],
};

/** "גמא + דפ"ר", in the fixed course order. */
const coursesText = (list) => APP_IDS.filter((id) => list?.includes(id)).map((id) => APPS[id].short).join(' + ');

function statusOf(u) {
  if (u.allowed && u.user_id) return 'active';
  if (u.allowed) return 'invited';
  return 'removed';
}

/** "לפני 4 דקות", "אתמול", or a date for anything older than a month. */
function ago(iso) {
  if (!iso) return null;
  const ms = Date.now() - Date.parse(iso);
  const min = Math.max(0, Math.floor(ms / 60000));
  if (min < 1) return 'עכשיו';
  if (min < 60) return min === 1 ? 'לפני דקה' : `לפני ${min} דקות`;
  const hours = Math.floor(min / 60);
  if (hours < 24) {
    if (hours === 1) return 'לפני שעה';
    if (hours === 2) return 'לפני שעתיים';
    return `לפני ${hours} שעות`;
  }
  const days = Math.floor(hours / 24);
  if (days === 1) return 'אתמול';
  if (days < 30) return `לפני ${days} ימים`;
  return h('span', { dir: 'ltr' }, formatStamp(iso));
}

const isOnline = (u) => Boolean(u.last_activity_at) && Date.now() - Date.parse(u.last_activity_at) < ONLINE_MIN * 60000;

function sortUsers(users) {
  const t = (iso) => (iso ? Date.parse(iso) : 0);
  return [...users].sort((a, b) => (Number(isTest(a)) - Number(isTest(b)))
    || (STATUS[statusOf(a)].order - STATUS[statusOf(b)].order)
    || (Number(b.is_me) - Number(a.is_me))
    || (t(b.last_activity_at || b.last_sign_in_at) - t(a.last_activity_at || a.last_sign_in_at))
    || a.email.localeCompare(b.email));
}

function numberStat(value, label, tone = '') {
  return h('div', { class: `stat ${tone}`.trim() },
    h('span', { class: 'stat-value', dir: 'ltr' }, String(value).padStart(2, '0')),
    h('span', { class: 'stat-label' }, label));
}

function fact(label, value) {
  return value ? h('span', { class: 'player-fact' }, h('span', { class: 'player-fact-k' }, `${label}: `), value) : null;
}

// ---- "לא הבנתי" reports ----

/** Where a report points: a dapar question / lesson, or a Gamma question / chapter. */
function reportTarget(ref) {
  const [chapter, part = ''] = ref.split('.');
  if (chapter.startsWith('dapar-')) {
    if (/^q\d+$/.test(part)) return { href: `#/dapar/${chapter}/learn?q=${ref}`, where: `דפ"ר · שאלה ${Number(part.slice(1))}` };
    if (part.startsWith('lesson-')) return { href: `#/dapar/${chapter}/lesson`, where: 'דפ"ר · ההסבר' };
    return { href: `#/dapar/${chapter}`, where: 'דפ"ר' };
  }
  if (/^q\d+$/.test(part)) return { href: `#/chapter/${chapter}?q=${ref}`, where: `גמא · שאלה ${Number(part.slice(1))}` };
  return { href: `#/chapter/${chapter}`, where: 'גמא' };
}

/** The open reports as plain text, grouped by place. No names, no emails. */
function reportsText(reports, now = new Date()) {
  const groups = new Map();
  for (const r of [...reports].reverse()) { // oldest first
    if (!groups.has(r.ref)) groups.set(r.ref, []);
    groups.get(r.ref).push(r.note);
  }
  const lines = [...groups].map(([ref, notes], i) => {
    const said = notes.filter(Boolean).map((n) => `"${n}"`);
    const count = notes.length > 1 ? ` ×${notes.length}` : '';
    return `${i + 1}. ${ref}${count}: ${said.length ? said.join(' | ') : '(בלי הערה)'}`;
  });
  return [`דיווחי "לא הבנתי" · ${reports.length} פתוחים · ${formatStamp(now)}`, ...lines].join('\n');
}

export function render() {
  const el = h('div', { class: 'admin' });
  let data = null;
  let busy = false;
  let alive = true;
  // False until supabase/schema.sql with course access has been run (no 'courses' from the server).
  let coursesOn = false;
  // "לא הבנתי": the list (null = schema.sql has no reports table yet), or the load error.
  let reports = [];
  let reportsError = null;
  let showResolved = false;

  async function load({ quiet = false } = {}) {
    if (!quiet) mount(el, head(null), loadingState('טוען את רשימת המשתמשים…'));
    try {
      const [overview, list] = await Promise.all([
        store.backend.adminOverview(),
        store.backend.adminReports(showResolved).then((r) => ({ r }), (error) => ({ error })),
      ]);
      data = overview;
      reports = list.error ? [] : list.r;
      reportsError = list.error || null;
      if (list.error) console.error('[admin] reports', list.error);
      coursesOn = (data.users || []).some((u) => 'courses' in u);
      if (alive) draw();
    } catch (e) {
      console.error('[admin] overview', e);
      if (alive) mount(el, head(null), errorState(toUserMessage(e), () => load()));
    }
  }

  async function setAccess(u, allowed) {
    if (busy) return;
    const name = u.display_name || u.username || u.email;
    if (!allowed) {
      const invited = statusOf(u) === 'invited';
      const ok = await confirmTyped(invited
        ? {
          title: `לבטל את ההזמנה של ${u.email}?`,
          text: 'המייל יוסר מרשימת המורשים, וההרשמה איתו תיחסם. אפשר להזמין שוב בכל רגע.',
          word: 'cancel',
          action: 'בטל הזמנה',
        }
        : {
          title: `להרחיק את ${name}?`,
          text: `${u.email} יאבד גישה מיד, גם אם הוא מחובר עכשיו: לא יראה כלום ולא יוכל לשמור. הנתונים שלו לא נמחקים, ואפשר להחזיר אותו בלחיצה.`,
          word: 'ban',
          action: 'הרחק',
        });
      if (!ok) return;
    }
    busy = true;
    el.classList.add('is-busy');
    try {
      const r = await store.backend.adminSetAccess(u.email, allowed);
      if (!r.changed) log('info', `${u.email}: לא היה מה לשנות`);
      else if (r.action === 'remove') log('warn', `${u.email} הורחק מהאתר`);
      else log('ok', `${u.email} ${r.action === 'restore' ? 'הוחזר לאתר' : 'הוזמן'}`);
    } catch (e) {
      log('err', toUserMessage(e));
    } finally {
      busy = false;
      el.classList.remove('is-busy');
    }
    await load({ quiet: true });
  }

  async function setCourses(u, id, on, box) {
    const next = cleanCourses(on ? [...(u.courses || []), id] : (u.courses || []).filter((c) => c !== id));
    if (busy || !next.length) {
      box.checked = !on; // busy, or the last course: keep it as it was
      return;
    }
    busy = true;
    el.classList.add('is-busy');
    try {
      const r = await store.backend.adminSetCourses(u.email, next);
      if (r.changed) log('ok', `${u.email}: ${coursesText(r.courses)}`);
      if (u.is_me) setMyCourses(r.courses);
    } catch (e) {
      log('err', toUserMessage(e));
    } finally {
      busy = false;
      el.classList.remove('is-busy');
    }
    await load({ quiet: true });
  }

  async function resolveReports(ids, resolved) {
    if (busy || !ids.length) return;
    busy = true;
    el.classList.add('is-busy');
    try {
      const r = await store.backend.adminResolveReports(ids, resolved);
      log('ok', resolved ? `סומנו כטופלו: ${r.changed}` : 'הדיווח נפתח שוב');
      refreshReports(); // his own "לא הבנתי" buttons follow
    } catch (e) {
      log('err', toUserMessage(e));
    } finally {
      busy = false;
      el.classList.remove('is-busy');
    }
    await load({ quiet: true });
  }

  function reportRow(r, users) {
    const t = reportTarget(r.ref);
    const who = users.get(r.user_id);
    const name = who?.display_name || r.display_name || who?.username || r.username || 'משתמש שנמחק';
    return h('li', { class: 'report', dataset: { resolved: String(Boolean(r.resolved_at)) } },
      h('div', { class: 'report-main' },
        h('p', { class: 'report-top' },
          h('a', { class: 'report-ref', dir: 'ltr', href: t.href }, r.ref),
          h('span', { class: 'report-where' }, t.where)),
        h('p', { class: `report-note${r.note ? '' : ' is-empty'}` }, r.note || '(בלי הערה)'),
        h('p', { class: 'report-who' }, name, ' · ', ago(r.updated_at),
          r.resolved_at ? [' · טופל ', ago(r.resolved_at)] : null)),
      h('div', { class: 'report-action' }, r.resolved_at
        ? h('button', { type: 'button', class: 'btn btn-ghost btn-sm', onClick: () => resolveReports([r.id], false) }, 'פתח שוב')
        : h('button', { type: 'button', class: 'btn btn-ok btn-sm', onClick: () => resolveReports([r.id], true) }, 'טופל')));
  }

  function reportsPanel(users) {
    const box = h('input', { type: 'checkbox', class: 'course-box', checked: showResolved });
    box.addEventListener('change', () => {
      showResolved = box.checked;
      load({ quiet: true });
    });
    const toggle = h('label', { class: 'course-pick report-toggle' }, box, h('span', 'גם שטופלו'));
    const opts = { title: 'לא הבנתי', icon: '?', className: 'panel-reports' };
    if (reportsError) return panel(opts, h('p', { class: 'log-empty' }, toUserMessage(reportsError)));
    if (reports === null) {
      return panel(opts, h('p', { class: 'log-empty' }, 'הדיווחים יופיעו כאן אחרי שמריצים שוב את supabase/schema.sql.'));
    }
    const open = reports.filter((r) => !r.resolved_at);
    const copyBox = h('textarea', { class: 'input report-copy', readonly: true, rows: '6', hidden: true, 'aria-label': 'הדיווחים כטקסט' });
    const copy = h('button', { type: 'button', class: 'btn btn-ghost btn-sm', disabled: !open.length }, 'העתק הכל');
    copy.addEventListener('click', async () => {
      const text = reportsText(open);
      try {
        await navigator.clipboard.writeText(text);
        copy.textContent = '✓ הועתק';
        log('ok', `הועתקו ${open.length} דיווחים (בלי שמות ומיילים)`);
        setTimeout(() => { copy.textContent = 'העתק הכל'; }, 1800);
      } catch {
        copyBox.hidden = false;
        copyBox.value = text;
        copyBox.focus();
        copyBox.select();
        log('warn', 'הדפדפן חסם העתקה אוטומטית: הטקסט מסומן בתיבה, העתק אותו ידנית');
      }
    });
    const doneAll = h('button', {
      type: 'button', class: 'btn btn-ok btn-sm', disabled: !open.length, onClick: () => resolveReports(open.map((r) => r.id), true),
    }, 'סמן הכל כטופל');
    return panel({ ...opts, actions: [toggle, copy, doneAll] },
      reports.length
        ? h('ol', { class: 'reports' }, reports.map((r) => reportRow(r, users)))
        : h('p', { class: 'log-empty' }, showResolved ? 'עוד אין דיווחים בכלל.' : 'אין דיווחים פתוחים.'),
      copyBox,
      h('p', { class: 'fineprint' }, '"העתק הכל" מעתיק רק את המקום ואת ההערה, בלי שמות ומיילים.'));
  }

  /** A checkbox per course. The last ticked one can't be unticked: removing someone is "הרחק". */
  function coursesControl(u) {
    if (!coursesOn) return null;
    const list = u.courses || [];
    if (statusOf(u) === 'removed') {
      return list.length ? h('p', { class: 'player-facts' }, fact('קורסים', `${coursesText(list)} (יחזרו עם "החזר")`)) : null;
    }
    return h('div', { class: 'player-courses', role: 'group', 'aria-label': `הקורסים של ${u.email}` },
      h('span', { class: 'player-fact-k' }, 'קורסים:'),
      APP_IDS.map((id) => {
        const boxId = uniqueId('crs');
        const checked = list.includes(id);
        const last = checked && list.length === 1;
        const box = h('input', { type: 'checkbox', id: boxId, class: 'course-box', checked, disabled: last });
        box.addEventListener('change', () => setCourses(u, id, box.checked, box));
        return h('label', {
          class: 'course-pick', for: boxId, title: last ? 'צריך לפחות קורס אחד. כדי להוציא מישהו מהאתר: הרחק.' : null,
        }, box, h('span', APPS[id].short));
      }));
  }

  function head(all) {
    const users = all ? all.filter((u) => !isTest(u)) : null;
    const count = (st) => (users ? users.filter((u) => statusOf(u) === st).length : '--');
    const week = users ? users.filter((u) => statusOf(u) === 'active' && u.active_days_7 > 0).length : '--';
    return h('header', { class: 'dash-head admin-head' },
      h('div', { class: 'dash-hello' },
        h('p', { class: 'pixel-kicker admin-kicker', dir: 'ltr' }, 'ADMIN · ROOT ACCESS'),
        h('h1', { class: 'page-title' }, h('span', { class: 'page-prompt', dir: 'ltr', 'aria-hidden': 'true' }, '#'), 'ניהול'),
        h('p', { class: 'page-sub' }, 'מי נמצא באתר, מתי היה פעיל, מי מורשה להיכנס ולאילו קורסים. הרחקה תופסת מיד, גם אצל מי שמחובר עכשיו. שינוי קורסים תופס בטעינה הבאה שלו.')),
      h('div', { class: 'stats' },
        numberStat(count('active'), 'פעילים', 'stat-ok'),
        numberStat(week, 'תרגלו השבוע', 'stat-accent'),
        numberStat(count('invited'), 'הוזמנו', 'stat-cyan'),
        numberStat(count('removed'), 'מורחקים', count('removed') ? 'stat-warn' : '')));
  }

  function playerRow(u) {
    const st = statusOf(u);
    const name = u.display_name || u.username || u.email.split('@')[0];
    const online = st === 'active' && isOnline(u);
    let action = null;
    if (u.is_admin) {
      action = h('span', { class: 'player-lock', title: 'מנהל לא מורחק מהפאנל' }, 'מנהל');
    } else if (st === 'removed') {
      action = h('button', { type: 'button', class: 'btn btn-ok btn-sm', onClick: () => setAccess(u, true) }, 'החזר');
    } else {
      action = h('button', {
        type: 'button', class: 'btn btn-err btn-sm', onClick: () => setAccess(u, false),
      }, st === 'invited' ? 'בטל הזמנה' : 'הרחק');
    }
    return h('li', { class: `player${isTest(u) ? ' is-test' : ''}`, 'data-status': st },
      h('span', { class: 'player-avatar', 'aria-hidden': 'true', dir: 'ltr' }, (u.username || u.email)[0].toUpperCase()),
      h('div', { class: 'player-main' },
        h('div', { class: 'player-top' },
          h('strong', { class: 'player-name' }, name),
          h('span', { class: `player-status st-${st}`, dir: 'ltr', title: STATUS[st].label }, STATUS[st].code),
          online ? h('span', { class: 'player-online', title: `פעיל ב-${ONLINE_MIN} הדקות האחרונות` }, h('span', { class: 'dot dot-ok' }), 'עכשיו') : null,
          u.is_admin ? h('span', { class: 'player-chip', dir: 'ltr' }, 'ADMIN') : null,
          u.is_me ? h('span', { class: 'player-chip chip-you', dir: 'ltr' }, 'YOU') : null,
          isTest(u) ? h('span', { class: 'player-chip chip-test', dir: 'ltr', title: 'חשבון בדיקה: לא נספר במספרים למעלה' }, 'TEST') : null),
        h('p', { class: 'player-id', dir: 'ltr' },
          u.username ? h('span', `@${u.username}`) : null,
          h('span', { class: 'player-email' }, u.email)),
        h('p', { class: 'player-facts' },
          st === 'invited'
            ? fact('הוזמן', ago(u.added_at))
            : [
              fact('פעילות אחרונה', ago(u.last_activity_at) || 'עוד לא ענה על שאלה'),
              fact('כניסה אחרונה', ago(u.last_sign_in_at)),
              fact('נרשם', u.signed_up_at ? h('span', { dir: 'ltr' }, formatStamp(u.signed_up_at)) : null),
              u.dapar_answers ? fact('דפ"ר', `${u.dapar_correct} נכונות מתוך ${u.dapar_answers} תשובות`) : null,
              u.open_reports ? fact('לא הבנתי', `${u.open_reports} פתוחים`) : null,
            ],
          u.note ? fact('הערה', u.note) : null),
        coursesControl(u)),
      st === 'invited' ? h('div', { class: 'player-nums' }) : h('dl', { class: 'player-nums' },
        h('div', h('dt', 'נפתרו'), h('dd', { dir: 'ltr' }, String(u.solved))),
        h('div', h('dt', 'תשובות'), h('dd', { dir: 'ltr' }, String(u.answers))),
        h('div', h('dt', 'פרקים'), h('dd', { dir: 'ltr' }, String(u.chapters_done))),
        h('div', h('dt', 'ימים/7'), h('dd', { dir: 'ltr' }, String(u.active_days_7)))),
      h('div', { class: 'player-action' }, action));
  }

  function inviteForm() {
    const emailId = uniqueId('adm');
    const noteId = uniqueId('adm');
    const email = h('input', {
      id: emailId, class: 'input', type: 'email', dir: 'ltr', autocomplete: 'off', spellcheck: 'false', required: true, placeholder: 'friend@gmail.com',
    });
    const note = h('input', { id: noteId, class: 'input', maxlength: '60', autocomplete: 'off', placeholder: 'למשל: יואב מהכיתה' });
    // Which courses the new email sees. Gamma is ticked by default, as before courses existed.
    const picks = APP_IDS.map((id) => {
      const boxId = uniqueId('inv');
      const box = h('input', { type: 'checkbox', id: boxId, class: 'course-box', checked: id === 'gamma', value: id });
      return { id, box, el: h('label', { class: 'course-pick', for: boxId }, box, h('span', APPS[id].title)) };
    });
    const coursesField = coursesOn
      ? h('fieldset', { class: 'field course-field' },
        h('legend', { class: 'field-label' }, 'קורסים'),
        h('div', { class: 'course-picks' }, picks.map((p) => p.el)),
        h('span', { class: 'field-hint' }, 'מה הוא יראה אחרי ההתחברות. אפשר לשנות אחר כך ברשימה.'))
      : null;
    const msg = h('p', { class: 'form-msg', role: 'alert', hidden: true });
    const submit = h('button', { type: 'submit', class: 'btn btn-primary' }, 'הוסף לרשימה');
    const show = (kind, text) => {
      msg.hidden = false;
      msg.dataset.kind = kind;
      msg.textContent = text;
    };
    const form = h('form', { class: 'admin-invite', novalidate: true },
      h('div', { class: 'field' }, h('label', { class: 'field-label', for: emailId }, 'אימייל'), email),
      h('div', { class: 'field' }, h('label', { class: 'field-label', for: noteId }, 'הערה (לא חובה)'), note,
        h('span', { class: 'field-hint' }, 'רק אתה רואה אותה, כדי לזכור מי זה')),
      coursesField,
      msg,
      h('div', { class: 'form-actions' }, submit));
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const value = email.value.trim().toLowerCase();
      if (!EMAIL_RE.test(value) || value.length > 254) return show('err', 'כתובת המייל לא תקינה.');
      const courses = coursesOn ? picks.filter((p) => p.box.checked).map((p) => p.id) : null;
      if (courses && !courses.length) return show('err', 'בחר לפחות קורס אחד.');
      if (busy) return undefined;
      busy = true;
      submit.disabled = true;
      try {
        const r = await store.backend.adminSetAccess(value, true, note.value.trim() || null, courses);
        if (!r.changed) {
          show('ok', 'המייל הזה כבר ברשימה.');
        } else {
          log('ok', `${value} ${r.action === 'restore' ? 'הוחזר לאתר' : 'הוזמן'}${r.courses ? ` · ${coursesText(r.courses)}` : ''}`);
          busy = false;
          await load({ quiet: true });
          return undefined;
        }
      } catch (err) {
        show('err', toUserMessage(err));
      } finally {
        busy = false;
        submit.disabled = false;
      }
      return undefined;
    });
    return h('div', null, form,
      h('p', { class: 'fineprint' }, 'אחרי ההוספה, שלח לו את הקישור לאתר. הוא נרשם בעצמו עם המייל הזה וסיסמה שהוא בוחר.'));
  }

  function logPanel(items) {
    if (!items.length) return h('p', { class: 'log-empty', dir: 'ltr' }, '$ tail admin.log  →  (ריק: עוד לא שינית כלום מהפאנל)');
    return h('ol', { class: 'log', dir: 'ltr' }, items.slice(0, 15).map((l) => {
      const [lvl, code, text] = LOG_TEXT[l.action] || ['info', 'INFO', l.action];
      return h('li', { class: 'log-line' },
        h('time', { class: 'log-time' }, formatStamp(l.at)),
        h('span', { class: `log-lvl lvl-${lvl}` }, code.padEnd(4, ' ')),
        h('span', { class: 'log-ref' }, l.email),
        h('span', { class: 'log-msg', dir: 'rtl' },
          l.action === 'courses'
            ? `${text}: ${coursesText(l.courses)}`
            : [text, l.note, l.action !== 'remove' && l.courses ? coursesText(l.courses) : null].filter(Boolean).join(' · ')));
    }));
  }

  function draw() {
    const users = sortUsers(data.users || []);
    const byId = new Map(users.filter((u) => u.user_id).map((u) => [u.user_id, u]));
    const refresh = h('button', { type: 'button', class: 'btn btn-ghost btn-sm', onClick: () => load({ quiet: true }) }, '↻ רענון');
    mount(el,
      head(users),
      panel({ title: 'שחקנים', icon: 'P1', className: 'panel-players', actions: refresh },
        users.length
          ? h('ul', { class: 'players' }, users.map(playerRow))
          : h('p', { class: 'log-empty' }, 'אין עדיין אף אחד ברשימה.')),
      reportsPanel(byId),
      h('div', { class: 'dash-grid' },
        panel({ title: 'הזמנת מייל', icon: '+' }, inviteForm()),
        panel({ title: 'יומן ניהול', icon: '$', className: 'panel-log' }, logPanel(data.log || []))),
      h('p', { class: 'fineprint admin-foot' },
        'הרחקה לא מוחקת כלום: החשבון והנתונים נשארים מוסתרים, ו"החזר" מחזיר הכל (גם את הקורסים). מנהלים לא מורחקים מכאן. ',
        'גם הסרת קורס לא מוחקת את ההתקדמות בו. ',
        'מחיקה לצמיתות: ב-Supabase, ‏Authentication → Users.'));
  }

  load();
  return {
    el,
    title: 'ניהול',
    path: '~/gamma/admin',
    destroy() {
      alive = false;
    },
  };
}
