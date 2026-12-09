/**
 * The card in the top-right corner of the main menu (layout inspired by
 * Optimio's login): sign in / sign up / reset password, or, once signed in,
 * a compact session card. In local demo mode it asks only for a username.
 */
import { h, s, mount, uniqueId } from './dom.js';
import { log } from './bus.js';
import { store, isSignedIn, signOut } from '../state.js';
import { toUserMessage, passwordProblem, PASSWORD_HINT } from '../data/errors.js';
import { MIN_PASSWORD } from '../config.js';
import { computeStreak, questionTotals, overallProgress } from '../data/stats.js';
import { progressBar } from './widgets.js';
import { computeXp } from '../data/xp.js';
import { levelSummary } from './xp-widgets.js';

const USERNAME_RE = /^[a-z0-9_]{3,20}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

let requestedTab = 'login';

/** Asks the card (if on screen) to show a tab and focus its first field. */
export function focusLogin(tab = 'login') {
  requestedTab = tab;
  window.dispatchEvent(new CustomEvent('gamma:focus-login', { detail: { tab } }));
}

function eyeIcon() {
  return s('svg', { width: '18', height: '18', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' },
    s('path', { d: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z' }),
    s('circle', { cx: '12', cy: '12', r: '3' }));
}

function field({ label, type = 'text', name, autocomplete, placeholder, dir, hint, minlength }) {
  const id = uniqueId('f');
  const input = h('input', {
    id, name, type, autocomplete, placeholder, dir, required: true, minlength,
    spellcheck: 'false', autocapitalize: 'off', class: 'input',
  });
  const hintEl = hint ? h('span', { class: 'field-hint', id: `${id}-hint` }, hint) : null;
  if (hintEl) input.setAttribute('aria-describedby', hintEl.id);
  let control = input;
  if (type === 'password') {
    const toggle = h('button', { type: 'button', class: 'pw-toggle', 'aria-label': 'הצג סיסמה', 'aria-pressed': 'false' }, eyeIcon());
    toggle.addEventListener('click', () => {
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      toggle.setAttribute('aria-pressed', String(show));
      toggle.setAttribute('aria-label', show ? 'הסתר סיסמה' : 'הצג סיסמה');
    });
    control = h('div', { class: 'pw-field' }, input, toggle);
  }
  return { el: h('div', { class: 'field' }, h('label', { for: id, class: 'field-label' }, label), control, hintEl), input };
}

function formMessage() {
  const el = h('p', { class: 'form-msg', role: 'alert', hidden: true });
  return {
    el,
    error(text) {
      el.hidden = false;
      el.dataset.kind = 'err';
      el.textContent = text;
    },
    note(text) {
      el.hidden = false;
      el.dataset.kind = 'ok';
      el.textContent = text;
    },
    clear() {
      el.hidden = true;
      el.textContent = '';
    },
  };
}

/** Wraps an async submit: disables the button, shows progress, reports errors. */
function handleSubmit(form, button, busyText, msg, run) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    msg.clear();
    const idle = button.textContent;
    button.disabled = true;
    button.textContent = busyText;
    try {
      await run();
    } catch (err) {
      console.warn('[auth]', err);
      msg.error(toUserMessage(err));
      log('err', toUserMessage(err));
    } finally {
      button.disabled = false;
      button.textContent = idle;
    }
  });
}

function loginForm() {
  const email = field({ label: 'אימייל', type: 'email', name: 'email', autocomplete: 'email', placeholder: 'name@example.com', dir: 'ltr' });
  const pw = field({ label: 'סיסמה', type: 'password', name: 'password', autocomplete: 'current-password', placeholder: '••••••••', dir: 'ltr' });
  const msg = formMessage();
  const submit = h('button', { type: 'submit', class: 'btn btn-primary btn-block' }, 'התחברות ◂');
  const forgot = h('button', { type: 'button', class: 'link-btn' }, 'שכחתי סיסמה');
  const form = h('form', { class: 'auth-form', novalidate: true }, email.el, pw.el, forgot, msg.el, submit);
  handleSubmit(form, submit, 'מתחבר…', msg, async () => {
    const e = email.input.value.trim();
    if (!EMAIL_RE.test(e) || !pw.input.value) {
      msg.error('צריך אימייל וסיסמה.');
      return;
    }
    await store.backend.signIn({ email: e, password: pw.input.value });
    log('ok', `התחברת · ${e}`);
  });
  return { form, first: email.input, forgot, email: email.input };
}

function signupForm() {
  const user = field({
    label: 'שם משתמש', name: 'username', autocomplete: 'username', placeholder: 'yehonatan', dir: 'ltr',
    hint: '3–20 תווים: a-z, ספרות, _',
  });
  const email = field({ label: 'אימייל', type: 'email', name: 'email', autocomplete: 'email', placeholder: 'name@example.com', dir: 'ltr' });
  const pw = field({
    label: 'סיסמה', type: 'password', name: 'new-password', autocomplete: 'new-password', placeholder: `לפחות ${MIN_PASSWORD} תווים`,
    dir: 'ltr', minlength: String(MIN_PASSWORD), hint: PASSWORD_HINT,
  });
  const msg = formMessage();
  const submit = h('button', { type: 'submit', class: 'btn btn-primary btn-block' }, 'יצירת משתמש ◂');
  const form = h('form', { class: 'auth-form', novalidate: true },
    user.el, email.el, pw.el, msg.el, submit,
    h('p', { class: 'auth-fineprint' }, 'ההרשמה פתוחה רק למיילים שאושרו מראש.'));
  handleSubmit(form, submit, 'יוצר…', msg, async () => {
    const username = user.input.value.trim().toLowerCase();
    const e = email.input.value.trim();
    if (!USERNAME_RE.test(username)) return msg.error('שם משתמש: 3–20 תווים, אותיות באנגלית קטנות, ספרות או _.');
    if (!EMAIL_RE.test(e)) return msg.error('כתובת המייל לא תקינה.');
    const pwProblem = passwordProblem(pw.input.value);
    if (pwProblem) return msg.error(pwProblem);
    const { needsConfirmation } = await store.backend.signUp({ email: e, password: pw.input.value, username });
    if (needsConfirmation) {
      msg.note('נשלח מייל אישור. לחץ על הקישור שבו ואז התחבר.');
      log('info', 'נשלח מייל אישור');
    } else {
      log('ok', `נוצר משתמש · ${username}`);
    }
    return undefined;
  });
  return { form, first: user.input };
}

function resetForm(onBack) {
  const email = field({ label: 'אימייל', type: 'email', name: 'email', autocomplete: 'email', placeholder: 'name@example.com', dir: 'ltr' });
  const msg = formMessage();
  const submit = h('button', { type: 'submit', class: 'btn btn-primary btn-block' }, 'שליחת קישור לאיפוס');
  const back = h('button', { type: 'button', class: 'link-btn', onClick: onBack }, '◂ חזרה להתחברות');
  const form = h('form', { class: 'auth-form', novalidate: true },
    h('p', { class: 'auth-fineprint' }, 'נשלח קישור לאיפוס הסיסמה. הוא פותח את האתר ומבקש סיסמה חדשה.'),
    email.el, msg.el, submit, back);
  handleSubmit(form, submit, 'שולח…', msg, async () => {
    const e = email.input.value.trim();
    if (!EMAIL_RE.test(e)) return msg.error('כתובת המייל לא תקינה.');
    await store.backend.requestPasswordReset(e);
    msg.note('אם המייל רשום, נשלח אליו קישור. בדוק גם בספאם.');
    log('info', 'נשלח קישור לאיפוס סיסמה');
    return undefined;
  });
  return { form, first: email.input };
}

function demoForm() {
  const user = field({
    label: 'שם משתמש', name: 'username', autocomplete: 'username', placeholder: 'yehonatan', dir: 'ltr',
    hint: 'בלי סיסמה: זה מצב הדגמה',
  });
  const msg = formMessage();
  const submit = h('button', { type: 'submit', class: 'btn btn-primary btn-block' }, 'כניסה למצב הדגמה ◂');
  const form = h('form', { class: 'auth-form', novalidate: true },
    h('p', { class: 'auth-demo-note' },
      h('span', { class: 'lvl-warn', dir: 'ltr' }, '[WARN]'), ' ',
      'אין חיבור ל-Supabase (המפתחות ב-',
      h('code', { dir: 'ltr' }, 'js/config.js'),
      ' ריקים). ההתקדמות נשמרת רק בדפדפן הזה.'),
    user.el, msg.el, submit);
  handleSubmit(form, submit, 'נכנס…', msg, async () => {
    await store.backend.signInLocal(user.input.value);
    log('ok', `נכנסת למצב הדגמה · ${user.input.value.trim().toLowerCase()}`);
  });
  return { form, first: user.input };
}

function sessionCard(variant) {
  const p = store.profile;
  const name = p?.display_name || p?.username || '?';
  // Latin initial from the username: a Hebrew yod (י) at avatar size looks like an apostrophe.
  const initial = (p?.username || name)[0]?.toUpperCase() || '?';
  const streak = computeStreak(store.days);
  const totals = questionTotals(store.questions);
  const overall = overallProgress(store.chapters);
  const logout = h('button', { type: 'button', class: 'btn btn-ghost btn-sm' }, 'התנתקות');
  logout.addEventListener('click', async () => {
    logout.disabled = true;
    await signOut();
    log('ok', 'התנתקת');
    location.hash = '#/';
  });

  if (store.dataError) {
    return h('div', { class: 'session session-error' },
      h('p', { class: 'session-line', dir: 'ltr' }, h('span', { class: 'dot dot-err' }), 'Session error'),
      h('p', { class: 'form-msg', 'data-kind': 'err' }, toUserMessage(store.dataError)),
      logout);
  }

  return h('div', { class: `session session-${variant}` },
    h('div', { class: 'session-id' },
      h('span', { class: 'avatar', 'aria-hidden': 'true' }, initial),
      h('div', { class: 'session-names' },
        h('strong', { class: 'session-display' }, name),
        h('span', { class: 'session-line', dir: 'ltr' },
          h('span', { class: 'dot dot-ok' }), 'Logged in as user: ', h('b', p?.username || '?')),
        store.session?.email ? h('span', { class: 'session-email', dir: 'ltr' }, store.session.email) : null)),
    h('dl', { class: 'session-stats' },
      h('div', h('dt', 'רצף'), h('dd', `${streak.current} ימים`, h('small', ` · שיא ${streak.best}`))),
      h('div', h('dt', 'נפתרו'), h('dd', `${totals.solved} שאלות`)),
      h('div', { class: 'session-progress' }, h('dt', 'התקדמות'), h('dd', progressBar(overall.pct, { size: 'sm' }), h('span', { class: 'session-pct' }, `${overall.pct}%`)))),
    store.content ? levelSummary(computeXp(store), { compact: true }) : null,
    h('div', { class: 'session-actions' },
      h('a', { class: 'btn btn-ghost btn-sm', href: '#/settings' }, 'הגדרות'),
      logout));
}

/**
 * The sign-in / sign-up / reset-password forms with their tabs (demo mode: the
 * username form). No frame: Gamma's card adds the terminal head, the dapar
 * screen its own. onTab(tab) runs whenever the shown form changes.
 */
export function authForms({ onTab } = {}) {
  if (store.backend.kind === 'local') {
    const demo = demoForm();
    return { nodes: [demo.form], focusFirst: () => demo.first.focus() };
  }

  const body = h('div', { class: 'auth-body' });
  const tabLogin = h('button', { type: 'button', class: 'auth-tab', role: 'tab' }, 'התחברות');
  const tabSignup = h('button', { type: 'button', class: 'auth-tab', role: 'tab' }, 'הרשמה');
  const tabs = h('div', { class: 'auth-tabs', role: 'tablist', 'aria-label': 'התחברות או הרשמה' }, tabLogin, tabSignup);
  let active = null;

  function show(tab) {
    let built;
    if (tab === 'signup') built = signupForm();
    else if (tab === 'reset') built = resetForm(() => show('login'));
    else {
      built = loginForm();
      built.forgot.addEventListener('click', () => show('reset'));
    }
    active = built;
    onTab?.(tab);
    tabLogin.setAttribute('aria-selected', String(tab !== 'signup'));
    tabSignup.setAttribute('aria-selected', String(tab === 'signup'));
    tabs.hidden = tab === 'reset';
    mount(body, built.form);
  }
  tabLogin.addEventListener('click', () => show('login'));
  tabSignup.addEventListener('click', () => show('signup'));
  show(requestedTab === 'signup' ? 'signup' : 'login');

  return {
    nodes: [tabs, body],
    focusFirst(tab) {
      if (tab && tab !== 'login' && tab !== 'signup') return;
      if (tab) show(tab);
      active?.first.focus();
    },
  };
}

/** The full card for the main menu. Re-render it on 'auth' / 'data' events. */
export function authCard() {
  const box = h('section', { class: 'auth-card', 'aria-label': isSignedIn() ? 'החשבון שלי' : 'התחברות' });
  const head = (text) => h('header', { class: 'auth-head', dir: 'ltr' },
    h('span', { class: 'auth-prompt' }, '$ '), text, h('span', { class: 'cursor', 'aria-hidden': 'true' }));

  if (isSignedIn()) {
    mount(box, head('whoami'), sessionCard('full'));
    return box;
  }

  const title = h('span');
  const forms = authForms({
    onTab: (tab) => {
      title.textContent = tab === 'signup' ? 'signup' : (tab === 'reset' ? 'reset-password' : 'login');
    },
  });
  if (store.backend.kind === 'local') title.textContent = 'login --demo';
  mount(box, head(title), ...forms.nodes);
  box.focusFirst = forms.focusFirst;
  return box;
}
