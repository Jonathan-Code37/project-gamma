/**
 * Main menu: the arcade title screen (design E). Pixel title + mascot, a
 * keyboard-driven menu (↑/↓, Enter, number keys) and "PRESS ENTER". Signed in,
 * the HUD in the title bar carries the player card, so the menu stands alone
 * under a rank line; signed out, the login card sits in the top-right corner.
 */
import { h } from '../ui/dom.js';
import { pixelWord, mascot } from '../ui/pixel.js';
import { authCard, focusLogin } from '../ui/auth-card.js';
import { log } from '../ui/bus.js';
import { store, isSignedIn, hasCourse, signOut, subscribe } from '../state.js';
import { continueTarget, questionTotals } from '../data/stats.js';
import { computeXp } from '../data/xp.js';
import { chapterLabel } from '../content/catalog-index.js';
import { toUserMessage } from '../data/errors.js';
import { phoneTarget } from '../ui/phone.js';

function hero() {
  return h('div', { class: 'hero' },
    h('div', { class: 'hero-art', dir: 'ltr' },
      h('div', { class: 'hero-words' },
        pixelWord('PROJECT', { className: 'px-small', label: 'Project' }),
        pixelWord('GAMMA', { className: 'px-big', label: 'Gamma' })),
      mascot({ className: 'hero-bot' })));
}

function rankLine() {
  // Signed in but the data did not load (removed account, network...): say so here,
  // the menu has no other place for it since the side card is gone when signed in.
  if (store.dataError) return h('p', { class: 'home-rank is-error', role: 'alert' }, toUserMessage(store.dataError));
  if (!store.content) return h('p', { class: 'home-rank' });
  const l = computeXp(store).level;
  return h('p', { class: 'home-rank' },
    `דרגה ${l.level} · `, h('b', l.name),
    l.next ? ` · עוד ${l.toNext} XP לדרגה ${l.next.level}: ${l.next.name}` : ' · הדרגה הגבוהה ביותר');
}

function menuItems(signedIn, toggleAbout) {
  if (signedIn) {
    const target = phoneTarget(continueTarget(store.chapters, store.questions));
    const t = questionTotals(store.questions);
    return [
      {
        label: 'המשך מאיפה שעצרת',
        hint: target ? `${chapterLabel(target)} · ${target.title}` : 'בחר פרק',
        href: target ? `#/chapter/${target.id}` : '#/courses',
      },
      { label: 'דאשבורד', hint: 'התקדמות, XP ומשימות', href: '#/dashboard' },
      { label: 'קורסים', hint: 'רשתות א׳ · רשתות ב׳ · אסמבלי', href: '#/courses' },
      { label: 'חזרה', hint: t.review ? `${t.review} שאלות מחכות לך` : 'אין מה לחזור עליו', href: '#/review' },
      hasCourse('dapar') ? { label: 'אימון דפ"ר', hint: 'מעבר לקורס הדפ"ר', href: '#/dapar' } : null,
      store.isAdmin ? { label: 'ניהול', hint: 'משתמשים והרשאות', href: '#/admin' } : null,
      { label: 'הגדרות', hint: 'פרופיל ותוכנית', href: '#/settings' },
      {
        label: 'התנתקות',
        hint: 'נתראה בסשן הבא',
        action: async () => {
          await signOut();
          log('ok', 'התנתקת');
        },
      },
    ].filter(Boolean);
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
    h('p', 'בכל פרק יש שאלות אמריקאיות, שאלות תיאורטיות ותרגילי קוד. הפתרון וההסבר נפתחים רק כשמבקשים. ההתקדמות, הטעויות, הרצף וה-XP נשמרים לכל משתמש בנפרד. אין כאן עוזר AI: הכל כתוב מראש.'));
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
    h('p', { class: 'press-start', dir: 'ltr', 'aria-hidden': 'true' }, signedIn ? 'PRESS ENTER' : 'PRESS START'),
    h('p', { class: 'menu-help' },
      h('kbd', '↑'), h('kbd', '↓'), ' בחירה · ', h('kbd', 'Enter'), ' אישור · ', h('kbd', `1–${nodes.length}`), ' קיצור · ',
      h('kbd', '/'), ' שורת פקודה'));

  const cardSlot = h('div', { class: 'home-card' });
  const rankSlot = h('div', { class: 'home-rank-slot' });
  const renderSide = () => {
    if (signedIn) rankSlot.replaceChildren(rankLine());
    else cardSlot.replaceChildren(authCard());
  };
  renderSide();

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
    if (type === 'activity' || type === 'progress' || type === 'profile') renderSide();
  });

  const main = h('div', { class: 'home-main' },
    signedIn ? rankSlot : null,
    hero(),
    signedIn ? null : h('p', { class: 'hero-intro' },
      'פורטל התרגול שלך לרשתות ולאסמבלי: שאלות, תרגילי קוד ופתרונות שנפתחים רק כשאתה מבקש.'),
    menu,
    about);
  const el = h('div', { class: `home${signedIn ? ' is-signed-in' : ''}` }, signedIn ? null : cardSlot, main);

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
