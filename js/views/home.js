/**
 * Main menu: the game-style title screen. Big pixel title + mascot, the
 * auth/session card in the top-right corner, and a keyboard-driven menu
 * (↑/↓, Enter, number keys).
 */
import { h } from '../ui/dom.js';
import { pixelWord, mascot } from '../ui/pixel.js';
import { authCard, focusLogin } from '../ui/auth-card.js';
import { log } from '../ui/bus.js';
import { store, isSignedIn, signOut, subscribe } from '../state.js';
import { continueTarget, questionTotals } from '../data/stats.js';
import { chapterLabel } from '../content/catalog-index.js';
import { branchTag } from '../ui/widgets.js';

function hero(signedIn) {
  const name = store.profile?.username || '';
  return h('div', { class: 'hero' },
    h('div', { class: 'hero-frame brackets' },
      h('p', { class: 'hero-kicker', dir: 'ltr' }, signedIn ? `Welcome back, ${name}` : 'Welcome to'),
      h('div', { class: 'hero-art', dir: 'ltr' },
        h('div', { class: 'hero-words' },
          pixelWord('PROJECT', { className: 'px-small', label: 'Project' }),
          pixelWord('GAMMA', { className: 'px-big', label: 'Gamma' })),
        mascot({ className: 'hero-bot' })),
      h('p', { class: 'hero-sub', dir: 'ltr' }, 'networks · assembly · command-line learning portal')),
    h('p', { class: 'hero-intro' },
      'פורטל התרגול שלך לרשתות ולאסמבלי: שאלות, תרגילי קוד ופתרונות שנפתחים רק כשאתה מבקש. הקלד ',
      h('kbd', { dir: 'ltr' }, 'help'), ' בשורת הפקודה למטה, או ', h('kbd', { dir: 'ltr' }, '/'), ' כדי להגיע אליה.'),
    h('div', { class: 'hero-meta', dir: 'ltr' },
      h('p', { class: 'hero-session' },
        h('span', { class: `dot ${signedIn ? 'dot-ok' : 'dot-off'}` }),
        signedIn ? ['Logged in as user: ', h('strong', name)] : 'Not logged in'),
      h('p', { class: 'hero-path' }, h('strong', '~/gamma'), ' ', branchTag())));
}

function menuItems(signedIn, toggleAbout) {
  if (signedIn) {
    const target = continueTarget(store.chapters, store.questions);
    const t = questionTotals(store.questions);
    return [
      {
        label: 'המשך מאיפה שעצרת',
        hint: target ? `${chapterLabel(target)} · ${target.title}` : 'בחר פרק',
        href: target ? `#/chapter/${target.id}` : '#/courses',
      },
      { label: 'דאשבורד', hint: 'התקדמות, רצף וסטטיסטיקות', href: '#/dashboard' },
      { label: 'קורסים', hint: 'רשתות א׳ · רשתות ב׳ · אסמבלי', href: '#/courses' },
      { label: 'חזרה', hint: `${t.flagged} מסומנות · ${t.mistakes} טעויות פתוחות`, href: '#/review' },
      { label: 'הגדרות', hint: 'פרופיל ותוכנית', href: '#/settings' },
      {
        label: 'התנתקות',
        hint: 'נתראה בסשן הבא',
        action: async () => {
          await signOut();
          log('ok', 'התנתקת');
        },
      },
    ];
  }
  const local = store.backend.kind === 'local';
  return [
    local
      ? { label: 'כניסה למצב הדגמה', hint: 'בלי חשבון: נשמר רק בדפדפן', action: () => focusLogin('login') }
      : { label: 'התחברות', hint: 'הכרטיס בפינה הימנית העליונה', action: () => focusLogin('login') },
    local ? null : { label: 'הרשמה', hint: 'רק למיילים שאושרו מראש', action: () => focusLogin('signup') },
    { label: 'מה זה Project Gamma?', hint: 'הסבר קצר', action: toggleAbout },
  ].filter(Boolean);
}

export function render() {
  const signedIn = isSignedIn();
  const about = h('div', { class: 'about', hidden: true },
    h('p', 'Project Gamma הוא פורטל לימוד פרטי לי ולכמה חברים: רשתות מחשבים לפי הספר "רשתות מחשבים" (המרכז לחינוך סייבר), ואסמבלי x86/x64 ב-MASM. ‏7 חודשים, 5 שעות בשבוע.'),
    h('p', 'בכל פרק יש שאלות אמריקאיות, שאלות תיאורטיות ותרגילי קוד. הפתרון וההסבר נפתחים רק כשמבקשים. ההתקדמות, הטעויות והרצף נשמרים לכל משתמש בנפרד. אין כאן עוזר AI: הכל כתוב מראש.'));
  const toggleAbout = () => {
    about.hidden = !about.hidden;
  };

  const items = menuItems(signedIn, toggleAbout);
  let selected = 0;
  const nodes = items.map((item, i) => {
    const content = [
      h('span', { class: 'menu-cursor', 'aria-hidden': 'true' }, '▶'),
      h('span', { class: 'menu-key', 'aria-hidden': 'true', dir: 'ltr' }, String(i + 1)),
      h('span', { class: 'menu-label' }, item.label),
      h('span', { class: 'menu-hint' }, item.hint),
    ];
    const el = item.href
      ? h('a', { class: 'menu-item', href: item.href, tabindex: '-1' }, content)
      : h('button', { type: 'button', class: 'menu-item', tabindex: '-1' }, content);
    if (item.action) el.addEventListener('click', item.action);
    el.addEventListener('mouseenter', () => select(i, false));
    el.addEventListener('focus', () => select(i, false));
    return el;
  });

  function select(i, focus = true) {
    selected = (i + nodes.length) % nodes.length;
    nodes.forEach((n, k) => {
      n.classList.toggle('is-selected', k === selected);
      n.setAttribute('tabindex', k === selected ? '0' : '-1');
    });
    if (focus) nodes[selected].focus();
  }
  select(0, false);

  const menu = h('nav', { class: 'menu', 'aria-label': 'תפריט ראשי' },
    h('ul', { class: 'menu-list' }, nodes.map((n) => h('li', n))),
    h('p', { class: 'menu-help' },
      h('kbd', '↑'), h('kbd', '↓'), ' בחירה · ', h('kbd', 'Enter'), ' אישור · ', h('kbd', `1–${nodes.length}`), ' קיצור'));

  const cardSlot = h('div', { class: 'home-card' });
  const renderCard = () => {
    cardSlot.replaceChildren(authCard());
  };
  renderCard();

  const onKey = (e) => {
    const t = e.target;
    if (t instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
    if (document.querySelector('dialog[open]')) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      select(selected + 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      select(selected - 1);
    } else if (/^[1-9]$/.test(e.key) && Number(e.key) <= nodes.length && !e.ctrlKey && !e.metaKey && !e.altKey) {
      select(Number(e.key) - 1);
      nodes[selected].click();
    }
  };
  document.addEventListener('keydown', onKey);

  const onFocusLogin = (e) => {
    const card = cardSlot.firstElementChild;
    card?.focusFirst?.(e.detail.tab);
    card?.classList.remove('is-pinged');
    void card?.offsetWidth; // restart the CSS animation
    card?.classList.add('is-pinged');
  };
  window.addEventListener('gamma:focus-login', onFocusLogin);

  const unsubscribe = subscribe((type) => {
    if (type === 'activity' || type === 'progress' || type === 'profile') renderCard();
  });

  const el = h('div', { class: `home${signedIn ? ' is-signed-in' : ''}` },
    cardSlot,
    h('div', { class: 'home-main' }, hero(signedIn), menu, about));

  return {
    el,
    title: 'תפריט ראשי',
    path: '~/gamma',
    destroy() {
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('gamma:focus-login', onFocusLogin);
      unsubscribe();
    },
    focus() {
      if (!signedIn) cardSlot.firstElementChild?.focusFirst?.();
    },
  };
}
